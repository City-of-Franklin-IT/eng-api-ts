"""Sync Geocivix project links and map points onto sureties.project.

Joins the public Geocivix DailyExport.geojson to dbo.project on COF NO == projectNo and fills:
  geocivixProjectId  - PROJECTID of the project's latest submittal (the UI builds the link from it)
  longitude/latitude - WGS84 point inside the union of the project's polygons (an experiment; may be NULL)

Never writes NULL over an existing value. Only touches those three columns on matching rows.
Environment: SURETIES_DB_HOST, SURETIES_DB_DATABASE, DB_USERNAME, DB_PASSWORD
Optional:    GEOCIVIX_URL, MIN_FEATURES (default 500), SYNC_INTERVAL_HOURS (default 24, with --loop)
Flags:       --dry-run  read and report, write nothing      --loop  run forever, once per interval
"""
import argparse
import json
import logging
import os
import re
import sys
import time
import urllib.request
from datetime import datetime

import pymssql
from pyproj import Transformer
from shapely.geometry import Polygon
from shapely.ops import unary_union

URL = os.environ.get(
    'GEOCIVIX_URL',
    'https://s3.us-east-1.amazonaws.com/files.idtplans.com/portals/1250/Datasets/1018/DailyExport.geojson')
MIN_FEATURES = int(os.environ.get('MIN_FEATURES', '500'))
TEST_TITLE = re.compile(r'\btest(ing)?\b|fdwwef', re.IGNORECASE)  # "expired" projects are wanted here
TO_WGS84 = Transformer.from_crs('EPSG:3857', 'EPSG:4326', always_xy=True)

log = logging.getLogger('geocivix-sync')


def fetch():
    request = urllib.request.Request(URL, headers={'User-Agent': 'geocivix-sync'})
    with urllib.request.urlopen(request, timeout=120) as response:
        data = json.load(response)
    features = data.get('features') if isinstance(data, dict) else None
    if not isinstance(features, list) or len(features) < MIN_FEATURES:
        raise RuntimeError(f'Refusing to continue: export has {len(features) if isinstance(features, list) else "no"} features (minimum {MIN_FEATURES})')
    return features


def parse_datetime(value):
    if not value:
        return datetime.min
    text = str(value).strip().strip("'").replace('ts ', '')
    for fmt in ('%Y-%m-%d %H:%M:%S', '%Y-%m-%dT%H:%M:%S', '%Y-%m-%d'):
        try:
            return datetime.strptime(text, fmt)
        except ValueError:
            continue
    return datetime.min


def ring_polygon(ring):
    """Closed, valid polygon from one ring, or None if it has no area."""
    points = [(float(p[0]), float(p[1])) for p in ring]
    if len(points) < 3:
        return None
    if points[0] != points[-1]:
        points.append(points[0])
    if len(points) < 4:
        return None
    polygon = Polygon(points)
    if not polygon.is_valid:
        polygon = polygon.buffer(0)
    return None if polygon.is_empty or polygon.area == 0 else polygon


def feature_geometry(geometry):
    """Rebuild a feature's shape from its rings.

    Some features encode several parts as one Polygon with several rings, so a ring's nesting
    depth (how many other rings contain it) decides shell (even) or hole (odd). Repeated rings are
    dropped and unclosed or invalid rings are repaired."""
    coordinates = (geometry or {}).get('coordinates')
    if not coordinates:
        return None

    polygons, seen = [], set()
    for ring in coordinates:
        key = tuple(map(tuple, ring))
        if key in seen:
            continue
        seen.add(key)
        polygon = ring_polygon(ring)
        if polygon is not None:
            polygons.append(polygon)
    if not polygons:
        return None

    depths = [sum(1 for j, other in enumerate(polygons) if i != j and other.contains(p.representative_point()))
              for i, p in enumerate(polygons)]
    shape = None
    for depth, polygon in sorted(zip(depths, polygons), key=lambda item: item[0]):
        if shape is None:
            shape = polygon
        elif depth % 2 == 0:
            shape = shape.union(polygon)
        else:
            shape = shape.difference(polygon)
    return shape


def build_projects(features):
    """{projectNo: {'id': PROJECTID of latest submittal, 'shapes': [...]}} from usable features."""
    grouped, skipped_test, skipped_cof = {}, 0, 0
    for feature in features:
        props = feature.get('properties') or {}
        if TEST_TITLE.search(props.get('PROJTITLE') or ''):
            skipped_test += 1
            continue
        cof = str(props.get('COF NO') or '').strip()
        project_id = str(props.get('PROJECTID') or '').strip()
        if not re.fullmatch(r'\d+', cof) or not re.fullmatch(r'\d+', project_id):
            skipped_cof += 1
            continue
        grouped.setdefault(int(cof), []).append(
            (parse_datetime(props.get('SUBMITTALACCEPTEDDATETIME')), int(project_id), feature.get('geometry')))

    projects = {}
    for cof, entries in grouped.items():
        _, latest_id, _ = max(entries, key=lambda e: (e[0], e[1]))
        projects[cof] = {'id': latest_id, 'geometries': [e[2] for e in entries]}
    log.info('features=%d usable_projects=%d skipped_test=%d skipped_non_numeric_cof=%d',
             len(features), len(projects), skipped_test, skipped_cof)
    return projects


def representative_lonlat(geometries):
    shapes = []
    for geometry in geometries:
        try:
            shape = feature_geometry(geometry)
        except Exception:  # one bad shape must not stop the job
            log.exception('Unable to build geometry')
            continue
        if shape is not None:
            shapes.append(shape)
    if not shapes:
        return None
    point = unary_union(shapes).representative_point()
    lon, lat = TO_WGS84.transform(point.x, point.y)
    return round(lon, 6), round(lat, 6)


def run(dry_run):
    projects = build_projects(fetch())

    connection = pymssql.connect(
        server=os.environ['SURETIES_DB_HOST'], user=os.environ['DB_USERNAME'],
        password=os.environ['DB_PASSWORD'], database=os.environ['SURETIES_DB_DATABASE'],
        login_timeout=30, timeout=120)
    try:
        cursor = connection.cursor(as_dict=True)
        cursor.execute('SELECT uuid, projectNo, geocivixProjectId, longitude, latitude FROM dbo.project')
        rows = cursor.fetchall()

        matched = updated = unchanged = with_point = 0
        for row in rows:
            match = projects.get(row['projectNo'])
            if not match:
                continue
            matched += 1

            changes = {}
            if row['geocivixProjectId'] != match['id']:
                changes['geocivixProjectId'] = match['id']

            lonlat = representative_lonlat(match['geometries'])
            if lonlat:
                with_point += 1
                lon, lat = lonlat
                if row['longitude'] is None or round(float(row['longitude']), 6) != lon:
                    changes['longitude'] = lon
                if row['latitude'] is None or round(float(row['latitude']), 6) != lat:
                    changes['latitude'] = lat

            if not changes:
                unchanged += 1
                continue
            updated += 1
            if not dry_run:
                assignments = ', '.join(f'{column} = %s' for column in changes)
                cursor.execute(f'UPDATE dbo.project SET {assignments} WHERE uuid = %s', (*changes.values(), row['uuid']))

        if matched == 0:
            raise RuntimeError('No projects matched; nothing written')
        if not dry_run:
            connection.commit()
        log.info('%sprojects=%d matched=%d unmatched=%d updated=%d unchanged=%d with_point=%d',
                 'DRY RUN ' if dry_run else '', len(rows), matched, len(rows) - matched, updated, unchanged, with_point)
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--dry-run', action='store_true')
    parser.add_argument('--loop', action='store_true')
    args = parser.parse_args()
    logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')

    if not args.loop:
        run(args.dry_run)
        return

    hours = float(os.environ.get('SYNC_INTERVAL_HOURS', '24'))
    if hours <= 0:
        raise SystemExit(f'SYNC_INTERVAL_HOURS must be positive, got {hours}')
    interval = hours * 3600
    while True:
        try:
            run(args.dry_run)
        except Exception:
            log.exception('Sync failed; existing values were left unchanged')
        time.sleep(interval)


if __name__ == '__main__':
    sys.exit(main())

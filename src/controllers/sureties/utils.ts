import { Op, Sequelize } from 'sequelize'

// Types
import { WhereOptions } from 'sequelize'
import { ParsedQs } from 'qs'

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

// Escape SQL Server LIKE wildcards so user input matches literally
export const likeContains = (term: string) => `%${ term.replace(/[[\]%_]/g, ch => `[${ ch }]`) }%`

// A single string query param; arrays (?a=1&a=2) and objects are ignored
export const queryString = (value: undefined | string | ParsedQs | (string | ParsedQs)[]) =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined

export const isDateOnly = (value: string | undefined): value is string => !!value && DATE_ONLY.test(value)

// Every whitespace-separated word must match at least one searchable field.
// Uses the include aliases from getBonds (subdivisionData, projectData, suretyData).
export const bondSearchWhere = (search: string): WhereOptions[] =>
  search
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10)
    .map(word => {
      const like = { [Op.like]: likeContains(word) }

      return {
        [Op.or]: [
          { improvement: like },
          { '$projectData.legalDescription$': like },
          { actionRequired: like },
          { '$subdivisionData.name$': like },
          { '$suretyData.instrumentNumber$': like },
          Sequelize.where(Sequelize.cast(Sequelize.col('projectData.projectNo'), 'NVARCHAR(20)'), like)
        ]
      }
    })

const DEFAULT_LIMIT = 25
const MAX_LIMIT = 100

export interface Pagination {
  page: number
  limit: number
  offset: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

// Pagination is opt-in: returns null when neither page nor limit is sent so callers keep the
// legacy full-array response. Returns an error message for invalid values; limit is clamped to MAX_LIMIT.
export const parsePagination = (query: { page?: unknown, limit?: unknown }): Pagination | null | { error: string } => {
  const rawPage = queryString(query.page as string | undefined)
  const rawLimit = queryString(query.limit as string | undefined)

  if(rawPage === undefined && rawLimit === undefined) return null

  const page = rawPage === undefined ? 1 : Number(rawPage)
  const limit = rawLimit === undefined ? DEFAULT_LIMIT : Number(rawLimit)

  if(!Number.isInteger(page) || page < 1) return { error: 'page must be a positive integer' }
  if(!Number.isInteger(limit) || limit < 1) return { error: 'limit must be a positive integer' }

  const clamped = Math.min(limit, MAX_LIMIT)

  return { page, limit: clamped, offset: (page - 1) * clamped }
}

export const paginationMeta = (pagination: Pagination, total: number): PaginationMeta => ({
  page: pagination.page,
  limit: pagination.limit,
  total,
  totalPages: Math.ceil(total / pagination.limit)
})

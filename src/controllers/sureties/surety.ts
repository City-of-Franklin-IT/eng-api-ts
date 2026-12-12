import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, Surety, SuretyType, sequelize } from '@models/sureties'
import { likeContains, paginationMeta, parsePagination, queryString } from './utils'
import type { PaginationMeta } from './utils'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model, Op } from 'sequelize'
import { WhereOptions } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get suretys
//@route   GET /api/v2/sureties/surety
//@query   suretyType: uuid
//@query   search: matched against instrument #
//@query   page, limit: optional pagination (limit max 100). Without them, all sureties are
//@query            returned and the response has no pagination key
//@access  Private
export const getSureties = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.SuretyInterface[], pagination?: PaginationMeta }>, next: NextFunction) => {
  const pagination = parsePagination(req.query)
  if(pagination && 'error' in pagination) {
    return next(new ErrorResponse(pagination.error, 400))
  }

  const and: WhereOptions[] = []

  const suretyType = queryString(req.query.suretyType)
  if(suretyType) and.push({ suretyType })

  const search = queryString(req.query.search)
  if(search) and.push({ instrumentNumber: { [Op.like]: likeContains(search) } })

  const where: WhereOptions = { [Op.and]: and }

  const { rows: records, count } = await Surety.findAndCountAll({
    where,
    include: [
      { model: SuretyType, as: 'suretyTypeData', attributes: { exclude: excludeEditorFields } }
    ],
    order: [['instrumentNumber', 'asc'], ['id', 'asc']],
    ...(pagination ? { limit: pagination.limit, offset: pagination.offset } : {})
  }) as unknown as { rows: (Model<Types.SuretyInterface> & Types.SuretyInterface)[], count: number }

  res.status(200).json({
    success: true,
    data: records,
    ...(pagination ? { pagination: paginationMeta(pagination, count) } : {})
  })
})

//@desc    Get surety
//@route   GET /api/v2/sureties/surety/:uuid
//@access  Private
export const getSurety = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.SuretyInterface }>, next: NextFunction) => {
  const record = await Surety.findOne({
    where: {
      uuid: req.params.uuid
    },
    include: [
      { model: SuretyType, as: 'suretyTypeData', attributes: { exclude: excludeEditorFields } }
    ]
  }) as Model<Types.SuretyInterface> & Types.SuretyInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return surety by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create surety
//@route   POST /api/v2/sureties/surety
//@access  Private
export const createSurety = asyncHandler(async (req: Request<{}, {}, Types.SuretyCreationAttributes>, res: Response<ControllerResponse & { data: Types.SuretyInterface }>, next: NextFunction) => {
  const { suretyType, instrumentNumber } = req.body


  const record = await Surety.create({
    suretyType,
    instrumentNumber,
    ...editorTracking(req)
  }) as Model<Types.SuretyInterface> & Types.SuretyInterface

  res.status(201).json({
    success: true,
    msg: 'Surety Created',
    data: record
  })
})

//@desc    Update surety
//@route   PUT /api/v2/sureties/surety/:uuid
//@access  Private
export const updateSurety = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.SuretyCreationAttributes>, res: Response<ControllerResponse & { data: Types.SuretyInterface }>, next: NextFunction) => {
  const { suretyType, instrumentNumber } = req.body


  const result = await Surety.update({
    suretyType,
    instrumentNumber,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update surety by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.SuretyInterface> & Types.SuretyInterface

  res.status(200).json({
    success: true,
    msg: 'Surety Updated',
    data
  })
})

//@desc    Delete surety
//@route   DELETE /api/v2/sureties/surety/:uuid
//@access  Private
export const deleteSurety = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const bonds = await Bond.count({ where: { surety: req.params.uuid } })

  if(bonds > 0) {
    return next(new ErrorResponse(`Surety backs ${ bonds } bond${ bonds === 1 ? '' : 's' }. Move or remove ${ bonds === 1 ? 'it' : 'them' } first`, 409))
  }

  const result = await Surety.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete surety by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Surety Deleted'
  })
})

//@desc    Set the bonds a surety backs
//@route   PUT /api/v2/sureties/surety/:uuid/bonds
//@body    { bonds: string[] } - bond uuids. Listed bonds move to this surety; bonds
//@body    currently on this surety that are not listed are left without a surety.
//@access  Private
export const setSuretyBonds = asyncHandler(async (req: Request<{ uuid: string }, {}, { bonds: unknown }>, res: Response<ControllerResponse & { data: { attached: number, detached: number } }>, next: NextFunction) => {
  const { bonds } = req.body

  if(!Array.isArray(bonds) || !bonds.every(b => typeof b === 'string')) {
    return next(new ErrorResponse('bonds must be an array of bond uuids', 400))
  }

  const surety = await Surety.findOne({ where: { uuid: req.params.uuid }, attributes: ['uuid'] })

  if(!surety) {
    return next(new ErrorResponse(`Unable to return surety by uuid ${ req.params.uuid }`, 404))
  }

  const uuids = [...new Set(bonds as string[])]
  const { updatedBy } = editorTracking(req)

  const data = await sequelize.transaction(async transaction => {
    const found = await Bond.count({ where: { uuid: { [Op.in]: uuids } }, transaction })

    if(found !== uuids.length) {
      throw new ErrorResponse('One or more bonds were not found', 400)
    }

    const [detached] = await Bond.update(
      { surety: null, updatedBy },
      { where: { surety: req.params.uuid, ...(uuids.length ? { uuid: { [Op.notIn]: uuids } } : {}) }, transaction }
    )

    const [attached] = uuids.length ?
      await Bond.update({ surety: req.params.uuid, updatedBy }, { where: { uuid: { [Op.in]: uuids } }, transaction }) :
      [0]

    return { attached, detached }
  })

  res.status(200).json({
    success: true,
    msg: 'Surety Bonds Updated',
    data
  })
})

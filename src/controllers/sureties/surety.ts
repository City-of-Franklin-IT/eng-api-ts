import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Surety, SuretyType } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get suretys
//@route   GET /api/v2/sureties/surety
//@access  Private
export const getSureties = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.SuretyInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(typeof req.query.suretyType === 'string') where.suretyType = req.query.suretyType

  const records = await Surety.findAll({
    where,
    include: [
      { model: SuretyType, as: 'suretyTypeData', attributes: { exclude: excludeEditorFields } }
    ],
    order: [['instrumentNumber', 'asc']]
  }) as (Model<Types.SuretyInterface> & Types.SuretyInterface)[]

  res.status(200).json({
    success: true,
    data: records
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

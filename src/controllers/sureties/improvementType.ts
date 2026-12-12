import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { ImprovementType } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get improvement types
//@route   GET /api/v2/sureties/improvement-type
//@access  Private
export const getImprovementTypes = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.ImprovementTypeInterface[] }>, next: NextFunction) => {
  const records = await ImprovementType.findAll({
    order: [['code', 'asc']]
  }) as (Model<Types.ImprovementTypeInterface> & Types.ImprovementTypeInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get improvement type
//@route   GET /api/v2/sureties/improvement-type/:uuid
//@access  Private
export const getImprovementType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.ImprovementTypeInterface }>, next: NextFunction) => {
  const record = await ImprovementType.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.ImprovementTypeInterface> & Types.ImprovementTypeInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return improvement type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create improvement type
//@route   POST /api/v2/sureties/improvement-type
//@access  Private
export const createImprovementType = asyncHandler(async (req: Request<{}, {}, Types.ImprovementTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.ImprovementTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const record = await ImprovementType.create({
    code,
    description,
    ...editorTracking(req)
  }) as Model<Types.ImprovementTypeInterface> & Types.ImprovementTypeInterface

  res.status(201).json({
    success: true,
    msg: 'Improvement type Created',
    data: record
  })
})

//@desc    Update improvement type
//@route   PUT /api/v2/sureties/improvement-type/:uuid
//@access  Private
export const updateImprovementType = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.ImprovementTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.ImprovementTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const result = await ImprovementType.update({
    code,
    description,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update improvement type by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.ImprovementTypeInterface> & Types.ImprovementTypeInterface

  res.status(200).json({
    success: true,
    msg: 'Improvement type Updated',
    data
  })
})

//@desc    Delete improvement type
//@route   DELETE /api/v2/sureties/improvement-type/:uuid
//@access  Private
export const deleteImprovementType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await ImprovementType.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete improvement type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Improvement type Deleted'
  })
})

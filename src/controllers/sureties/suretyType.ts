import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { SuretyType } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get surety types
//@route   GET /api/v2/sureties/surety-type
//@access  Private
export const getSuretyTypes = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.SuretyTypeInterface[] }>, next: NextFunction) => {
  const records = await SuretyType.findAll({
    order: [['code', 'asc']]
  }) as (Model<Types.SuretyTypeInterface> & Types.SuretyTypeInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get surety type
//@route   GET /api/v2/sureties/surety-type/:uuid
//@access  Private
export const getSuretyType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.SuretyTypeInterface }>, next: NextFunction) => {
  const record = await SuretyType.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.SuretyTypeInterface> & Types.SuretyTypeInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return surety type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create surety type
//@route   POST /api/v2/sureties/surety-type
//@access  Private
export const createSuretyType = asyncHandler(async (req: Request<{}, {}, Types.SuretyTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.SuretyTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const record = await SuretyType.create({
    code,
    description,
    ...editorTracking(req)
  }) as Model<Types.SuretyTypeInterface> & Types.SuretyTypeInterface

  res.status(201).json({
    success: true,
    msg: 'Surety type Created',
    data: record
  })
})

//@desc    Update surety type
//@route   PUT /api/v2/sureties/surety-type/:uuid
//@access  Private
export const updateSuretyType = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.SuretyTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.SuretyTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const result = await SuretyType.update({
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
    return next(new ErrorResponse(`Unable to update surety type by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.SuretyTypeInterface> & Types.SuretyTypeInterface

  res.status(200).json({
    success: true,
    msg: 'Surety type Updated',
    data
  })
})

//@desc    Delete surety type
//@route   DELETE /api/v2/sureties/surety-type/:uuid
//@access  Private
export const deleteSuretyType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await SuretyType.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete surety type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Surety type Deleted'
  })
})

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { BondClass } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get bond classs
//@route   GET /api/v2/sureties/bond-class
//@access  Private
export const getBondClasss = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondClassInterface[] }>, next: NextFunction) => {
  const records = await BondClass.findAll({
    order: [['code', 'asc']]
  }) as (Model<Types.BondClassInterface> & Types.BondClassInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get bond class
//@route   GET /api/v2/sureties/bond-class/:uuid
//@access  Private
export const getBondClass = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.BondClassInterface }>, next: NextFunction) => {
  const record = await BondClass.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.BondClassInterface> & Types.BondClassInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return bond class by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create bond class
//@route   POST /api/v2/sureties/bond-class
//@access  Private
export const createBondClass = asyncHandler(async (req: Request<{}, {}, Types.BondClassCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondClassInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const record = await BondClass.create({
    code,
    description,
    ...editorTracking(req)
  }) as Model<Types.BondClassInterface> & Types.BondClassInterface

  res.status(201).json({
    success: true,
    msg: 'Bond class Created',
    data: record
  })
})

//@desc    Update bond class
//@route   PUT /api/v2/sureties/bond-class/:uuid
//@access  Private
export const updateBondClass = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.BondClassCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondClassInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const result = await BondClass.update({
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
    return next(new ErrorResponse(`Unable to update bond class by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.BondClassInterface> & Types.BondClassInterface

  res.status(200).json({
    success: true,
    msg: 'Bond class Updated',
    data
  })
})

//@desc    Delete bond class
//@route   DELETE /api/v2/sureties/bond-class/:uuid
//@access  Private
export const deleteBondClass = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await BondClass.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete bond class by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Bond class Deleted'
  })
})

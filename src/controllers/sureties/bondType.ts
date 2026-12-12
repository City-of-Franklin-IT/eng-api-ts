import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { BondType } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get bond types
//@route   GET /api/v2/sureties/bond-type
//@access  Private
export const getBondTypes = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondTypeInterface[] }>, next: NextFunction) => {
  const records = await BondType.findAll({
    order: [['code', 'asc']]
  }) as (Model<Types.BondTypeInterface> & Types.BondTypeInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get bond type
//@route   GET /api/v2/sureties/bond-type/:uuid
//@access  Private
export const getBondType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.BondTypeInterface }>, next: NextFunction) => {
  const record = await BondType.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.BondTypeInterface> & Types.BondTypeInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return bond type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create bond type
//@route   POST /api/v2/sureties/bond-type
//@access  Private
export const createBondType = asyncHandler(async (req: Request<{}, {}, Types.BondTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const record = await BondType.create({
    code,
    description,
    ...editorTracking(req)
  }) as Model<Types.BondTypeInterface> & Types.BondTypeInterface

  res.status(201).json({
    success: true,
    msg: 'Bond type Created',
    data: record
  })
})

//@desc    Update bond type
//@route   PUT /api/v2/sureties/bond-type/:uuid
//@access  Private
export const updateBondType = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.BondTypeCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondTypeInterface }>, next: NextFunction) => {
  const { code, description } = req.body


  const result = await BondType.update({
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
    return next(new ErrorResponse(`Unable to update bond type by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.BondTypeInterface> & Types.BondTypeInterface

  res.status(200).json({
    success: true,
    msg: 'Bond type Updated',
    data
  })
})

//@desc    Delete bond type
//@route   DELETE /api/v2/sureties/bond-type/:uuid
//@access  Private
export const deleteBondType = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await BondType.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete bond type by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Bond type Deleted'
  })
})

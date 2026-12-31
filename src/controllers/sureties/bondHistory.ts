import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { BondHistory } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get bond history entrys
//@route   GET /api/v2/sureties/bond-history
//@access  Private
export const getBondHistory = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondHistoryInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(req.query.bond) where.bond = req.query.bond as string

  const records = await BondHistory.findAll({
    where,
    order: [['entryDate', 'asc'], ['sequence', 'asc']]
  }) as (Model<Types.BondHistoryInterface> & Types.BondHistoryInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get bond history entry
//@route   GET /api/v2/sureties/bond-history/:uuid
//@access  Private
export const getBondHistoryEntry = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.BondHistoryInterface }>, next: NextFunction) => {
  const record = await BondHistory.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.BondHistoryInterface> & Types.BondHistoryInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return bond history entry by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create bond history entry
//@route   POST /api/v2/sureties/bond-history
//@access  Private
export const createBondHistoryEntry = asyncHandler(async (req: Request<{}, {}, Types.BondHistoryCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondHistoryInterface }>, next: NextFunction) => {
  const { bond, sequence, entryDate, note } = req.body


  // Default to the next sequence number for the bond when one is not supplied
  const nextSequence = sequence ?? (((await BondHistory.max('sequence', { where: { bond } })) as number | null) ?? 0) + 1

  const record = await BondHistory.create({
    bond,
    sequence: nextSequence,
    entryDate,
    note,
    ...editorTracking(req)
  }) as Model<Types.BondHistoryInterface> & Types.BondHistoryInterface

  res.status(201).json({
    success: true,
    msg: 'Bond history entry Created',
    data: record
  })
})

//@desc    Update bond history entry
//@route   PUT /api/v2/sureties/bond-history/:uuid
//@access  Private
export const updateBondHistoryEntry = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.BondHistoryCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondHistoryInterface }>, next: NextFunction) => {
  const { bond, sequence, entryDate, note } = req.body


  const result = await BondHistory.update({
    bond,
    sequence,
    entryDate,
    note,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update bond history entry by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.BondHistoryInterface> & Types.BondHistoryInterface

  res.status(200).json({
    success: true,
    msg: 'Bond history entry Updated',
    data
  })
})

//@desc    Delete bond history entry
//@route   DELETE /api/v2/sureties/bond-history/:uuid
//@access  Private
export const deleteBondHistoryEntry = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await BondHistory.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete bond history entry by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Bond history entry Deleted'
  })
})

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, Project, Subdivision } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get subdivisions
//@route   GET /api/v2/sureties/subdivision
//@access  Private
export const getSubdivisions = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.SubdivisionInterface[] }>, next: NextFunction) => {
  const records = await Subdivision.findAll({
    order: [['name', 'asc']]
  }) as (Model<Types.SubdivisionInterface> & Types.SubdivisionInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get subdivision
//@route   GET /api/v2/sureties/subdivision/:uuid
//@access  Private
export const getSubdivision = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.SubdivisionInterface }>, next: NextFunction) => {
  const record = await Subdivision.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.SubdivisionInterface> & Types.SubdivisionInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return subdivision by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create subdivision
//@route   POST /api/v2/sureties/subdivision
//@access  Private
export const createSubdivision = asyncHandler(async (req: Request<{}, {}, Types.SubdivisionCreationAttributes>, res: Response<ControllerResponse & { data: Types.SubdivisionInterface }>, next: NextFunction) => {
  const { name } = req.body


  const record = await Subdivision.create({
    name,
    ...editorTracking(req)
  }) as Model<Types.SubdivisionInterface> & Types.SubdivisionInterface

  res.status(201).json({
    success: true,
    msg: 'Subdivision Created',
    data: record
  })
})

//@desc    Update subdivision
//@route   PUT /api/v2/sureties/subdivision/:uuid
//@access  Private
export const updateSubdivision = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.SubdivisionCreationAttributes>, res: Response<ControllerResponse & { data: Types.SubdivisionInterface }>, next: NextFunction) => {
  const { name } = req.body


  const result = await Subdivision.update({
    name,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update subdivision by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.SubdivisionInterface> & Types.SubdivisionInterface

  res.status(200).json({
    success: true,
    msg: 'Subdivision Updated',
    data
  })
})

//@desc    Delete subdivision
//@route   DELETE /api/v2/sureties/subdivision/:uuid
//@access  Private
export const deleteSubdivision = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const bond = await Bond.count({ where: { subdivision: req.params.uuid } })

  if(bond > 0) {
    return next(new ErrorResponse(`Subdivision has ${ bond } bond${ bond === 1 ? '' : 's' }. Move or remove ${ bond === 1 ? 'it' : 'them' } first`, 409))
  }

  const project = await Project.count({ where: { subdivision: req.params.uuid } })

  if(project > 0) {
    return next(new ErrorResponse(`Subdivision has ${ project } project${ project === 1 ? '' : 's' }. Move or remove ${ project === 1 ? 'it' : 'them' } first`, 409))
  }

  const result = await Subdivision.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete subdivision by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Subdivision Deleted'
  })
})

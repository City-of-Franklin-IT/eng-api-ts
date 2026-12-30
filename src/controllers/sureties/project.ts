import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { queryString } from './utils'
import { Bond, BondContact, BondHistory, Project, Subdivision, sequelize } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model, Op } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get projects
//@route   GET /api/v2/sureties/project
//@access  Private
export const getProjects = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.ProjectInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(req.query.subdivision) where.subdivision = req.query.subdivision as string

  const records = await Project.findAll({
    where,
    include: [
      { model: Subdivision, as: 'subdivisionData', attributes: { exclude: excludeEditorFields } }
    ],
    order: [['projectNo', 'asc']]
  }) as (Model<Types.ProjectInterface> & Types.ProjectInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get project
//@route   GET /api/v2/sureties/project/:uuid
//@access  Private
export const getProject = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.ProjectInterface }>, next: NextFunction) => {
  const record = await Project.findOne({
    where: {
      uuid: req.params.uuid
    },
    include: [
      { model: Subdivision, as: 'subdivisionData', attributes: { exclude: excludeEditorFields } }
    ]
  }) as Model<Types.ProjectInterface> & Types.ProjectInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return project by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create project
//@route   POST /api/v2/sureties/project
//@access  Private
export const createProject = asyncHandler(async (req: Request<{}, {}, Types.ProjectCreationAttributes>, res: Response<ControllerResponse & { data: Types.ProjectInterface }>, next: NextFunction) => {
  const { projectNo, subdivision, legalDescription } = req.body

  const record = await Project.create({
    projectNo,
    subdivision,
    legalDescription,
    ...editorTracking(req)
  }) as Model<Types.ProjectInterface> & Types.ProjectInterface

  res.status(201).json({
    success: true,
    msg: 'Project Created',
    data: record
  })
})

//@desc    Update project
//@route   PUT /api/v2/sureties/project/:uuid
//@access  Private
export const updateProject = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.ProjectCreationAttributes>, res: Response<ControllerResponse & { data: Types.ProjectInterface }>, next: NextFunction) => {
  const { projectNo, subdivision, legalDescription } = req.body

  const result = await Project.update({
    projectNo,
    subdivision,
    legalDescription,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update project by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.ProjectInterface> & Types.ProjectInterface

  res.status(200).json({
    success: true,
    msg: 'Project Updated',
    data
  })
})

//@desc    Delete project
//@route   DELETE /api/v2/sureties/project/:uuid
//@query   cascade: "true" to also delete the project's bonds (and, through DB cascades, their
//@query            history and contact links) in one transaction. Without it, a project that
//@query            still has bonds is refused with a 409.
//@access  Private
export const deleteProject = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data?: { bonds: number, bondHistory: number, bondContacts: number } }>, next: NextFunction) => {
  if(queryString(req.query.cascade) === 'true') {
    // bondHistory and bondContact rows are removed by ON DELETE CASCADE when their bond is deleted
    const data = await sequelize.transaction(async transaction => {
      const project = await Project.findOne({ where: { uuid: req.params.uuid }, attributes: ['uuid'], transaction })

      if(!project) {
        throw new ErrorResponse(`Unable to delete project by uuid ${ req.params.uuid }`, 404)
      }

      const bonds = await Bond.findAll({ where: { project: req.params.uuid }, attributes: ['uuid'], transaction, raw: true }) as unknown as { uuid: string }[]
      const uuids = bonds.map(b => b.uuid)

      const bondHistory = uuids.length ? await BondHistory.count({ where: { bond: { [Op.in]: uuids } }, transaction }) : 0
      const bondContacts = uuids.length ? await BondContact.count({ where: { bond: { [Op.in]: uuids } }, transaction }) : 0

      if(uuids.length) {
        await Bond.destroy({ where: { project: req.params.uuid }, transaction })
      }

      await Project.destroy({ where: { uuid: req.params.uuid }, transaction })

      return { bonds: uuids.length, bondHistory, bondContacts }
    })

    return res.status(200).json({
      success: true,
      msg: 'Project and Bonds Deleted',
      data
    })
  }

  const bond = await Bond.count({ where: { project: req.params.uuid } })

  if(bond > 0) {
    return next(new ErrorResponse(`Project has ${ bond } bond${ bond === 1 ? '' : 's' }. Move or remove ${ bond === 1 ? 'it' : 'them' } first`, 409))
  }

  const result = await Project.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete project by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Project Deleted'
  })
})

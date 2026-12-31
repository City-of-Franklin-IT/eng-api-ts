import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, BondClass, BondContact, BondHistory, BondType, Contact, ContactEmail, ContactPhone, ImprovementType, Meeting, Project, Subdivision, Surety, SuretyType } from '@models/sureties'
import { bondSearchWhere, paginationMeta, parsePagination, queryString } from './utils'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model, Op } from 'sequelize'
import { WhereOptions } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import { PaginationMeta } from './utils'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

// A bond's project must belong to the bond's subdivision
const checkProject = async (subdivision: string | undefined, project: string | null | undefined) => {
  if(!project) return null

  const record = await Project.findOne({ where: { uuid: project }, attributes: ['subdivision'] }) as (Model<Types.ProjectInterface> & Types.ProjectInterface) | null

  if(!record) return 'Project not found'
  if(record.subdivision !== subdivision) return 'Project does not belong to the selected subdivision'

  return null
}

// Maintenance fields (amounts, date established, date released) belong only to Maintenance Agreement (MA) bonds.
// An MA bond must have both maintenance amounts (not negative) and a maintenance date established.
// A maintenance date released (closed MA) is optional, but needs the date established and cannot be before it.
// Performance (PA) and Cash Contribution (CC) bonds must have none of the maintenance fields.
// A bond with no class is not checked.
const checkMaintenanceFields = async (bondClass: string | null | undefined, original: number | null | undefined, current: number | null | undefined, dateEstablished: Date | string | null | undefined, dateReleased: Date | string | null | undefined) => {
  if(!bondClass) return null

  const record = await BondClass.findOne({ where: { uuid: bondClass }, attributes: ['code'] }) as (Model<Types.BondClassInterface> & Types.BondClassInterface) | null

  if(!record) return 'Bond class not found'

  const hasOriginal = original != null
  const hasCurrent = current != null

  if(record.code === 'MA') {
    if(!hasOriginal || !hasCurrent || !dateEstablished) return 'Maintenance agreement bonds require maintenance original amount, maintenance current amount and maintenance date established'
    if(original < 0 || current < 0) return 'Maintenance amounts cannot be negative'

    if(dateReleased) {
      const established = Date.parse(String(dateEstablished))
      const released = Date.parse(String(dateReleased))

      if(Number.isNaN(established) || Number.isNaN(released)) return 'Invalid maintenance date'
      if(released < established) return 'Maintenance date released cannot be before maintenance date established'
    }
  } else if(hasOriginal || hasCurrent || dateEstablished || dateReleased) {
    return 'Maintenance amounts and dates are only allowed on maintenance agreement bonds'
  }

  return null
}

//@desc    Get bonds
//@route   GET /api/v2/sureties/bond
//@query   subdivision, project, bondType, bondClass, improvementType, meeting: uuid
//@query   surety: uuid, or "none" for bonds without a surety
//@query   search: words matched against improvement, legal description, action required,
//@query           subdivision name, project #, surety instrument #
//@query   actionRequired: "true" for bonds with an action required note
//@query   page, limit: optional pagination (limit max 100). Without them, all bonds are returned
//@query            and the response has no pagination key
//@access  Private
export const getBonds = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondInterface[], pagination?: PaginationMeta }>, next: NextFunction) => {
  const pagination = parsePagination(req.query)
  if(pagination && 'error' in pagination) {
    return next(new ErrorResponse(pagination.error, 400))
  }

  const and: WhereOptions[] = []

  for(const key of ['subdivision', 'project', 'bondType', 'bondClass', 'improvementType', 'meeting'] as const) {
    const value = queryString(req.query[key])
    if(value) and.push({ [key]: value })
  }

  const surety = queryString(req.query.surety)
  if(surety === 'none') and.push({ surety: null })
  else if(surety) and.push({ surety })

  if(queryString(req.query.actionRequired) === 'true') {
    and.push({ actionRequired: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] } })
  }

  const search = queryString(req.query.search)
  if(search) and.push(...bondSearchWhere(search))

  const where: WhereOptions = { [Op.and]: and }

  const { rows: records, count } = await Bond.findAndCountAll({
    where,
    include: [
      { model: Subdivision, as: 'subdivisionData', attributes: { exclude: excludeEditorFields } },
      { model: Project, as: 'projectData', attributes: { exclude: excludeEditorFields } },
      { model: BondType, as: 'bondTypeData', attributes: { exclude: excludeEditorFields } },
      { model: BondClass, as: 'bondClassData', attributes: { exclude: excludeEditorFields } },
      { model: ImprovementType, as: 'improvementTypeData', attributes: { exclude: excludeEditorFields } },
      { model: Surety, as: 'suretyData', attributes: { exclude: excludeEditorFields }, include: [{ model: SuretyType, as: 'suretyTypeData', attributes: { exclude: excludeEditorFields } }] },
      { model: Meeting, as: 'meetingData', attributes: { exclude: excludeEditorFields } }
    ],
    order: [['id', 'asc']],
    ...(pagination ? { limit: pagination.limit, offset: pagination.offset } : {})
  }) as unknown as { rows: (Model<Types.BondInterface> & Types.BondInterface)[], count: number }

  res.status(200).json({
    success: true,
    data: records,
    ...(pagination ? { pagination: paginationMeta(pagination, count) } : {})
  })
})

//@desc    Get bond
//@route   GET /api/v2/sureties/bond/:uuid
//@access  Private
export const getBond = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.BondInterface }>, next: NextFunction) => {
  const record = await Bond.findOne({
    where: {
      uuid: req.params.uuid
    },
    include: [
      { model: Subdivision, as: 'subdivisionData', attributes: { exclude: excludeEditorFields } },
      { model: Project, as: 'projectData', attributes: { exclude: excludeEditorFields } },
      { model: BondType, as: 'bondTypeData', attributes: { exclude: excludeEditorFields } },
      { model: BondClass, as: 'bondClassData', attributes: { exclude: excludeEditorFields } },
      { model: ImprovementType, as: 'improvementTypeData', attributes: { exclude: excludeEditorFields } },
      { model: Surety, as: 'suretyData', attributes: { exclude: excludeEditorFields }, include: [{ model: SuretyType, as: 'suretyTypeData', attributes: { exclude: excludeEditorFields } }] },
      { model: Meeting, as: 'meetingData', attributes: { exclude: excludeEditorFields } },
      { model: BondHistory, as: 'BondHistories', attributes: { exclude: excludeEditorFields } },
      { model: BondContact, as: 'BondContacts', attributes: { exclude: excludeEditorFields }, include: [{ model: Contact, as: 'contactData', attributes: { exclude: excludeEditorFields }, include: [{ model: ContactEmail, as: 'Emails', attributes: { exclude: excludeEditorFields } }, { model: ContactPhone, as: 'Phones', attributes: { exclude: excludeEditorFields } }] }] }
    ],
    order: [
      [{ model: BondHistory, as: 'BondHistories' }, 'entryDate', 'asc'],
      [{ model: BondHistory, as: 'BondHistories' }, 'sequence', 'asc']
    ]
  }) as Model<Types.BondInterface> & Types.BondInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return bond by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create bond
//@route   POST /api/v2/sureties/bond
//@access  Private
export const createBond = asyncHandler(async (req: Request<{}, {}, Types.BondCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondInterface }>, next: NextFunction) => {
  const { subdivision, project, bondType, bondClass, improvement, improvementType, dateEstablished, originalAmount, currentAmount, maintenanceOriginalAmount, maintenanceCurrentAmount, maintenanceDateEstablished, maintenanceDateReleased, surety, meeting, actionRequired, isPaperless } = req.body

  if(originalAmount != null && currentAmount != null && currentAmount > originalAmount) {
    return next(new ErrorResponse('Current amount cannot exceed original amount', 400))
  }

  if(maintenanceOriginalAmount != null && maintenanceCurrentAmount != null && maintenanceCurrentAmount > maintenanceOriginalAmount) {
    return next(new ErrorResponse('Maintenance current amount cannot exceed maintenance original amount', 400))
  }

  const maintenanceError = await checkMaintenanceFields(bondClass, maintenanceOriginalAmount, maintenanceCurrentAmount, maintenanceDateEstablished, maintenanceDateReleased)
  if(maintenanceError) {
    return next(new ErrorResponse(maintenanceError, 400))
  }

  const projectError = await checkProject(subdivision, project)
  if(projectError) {
    return next(new ErrorResponse(projectError, 400))
  }


  const record = await Bond.create({
    subdivision,
    project,
    bondType,
    bondClass,
    improvement,
    improvementType,
    dateEstablished,
    originalAmount,
    currentAmount,
    maintenanceOriginalAmount,
    maintenanceCurrentAmount,
    maintenanceDateEstablished,
    maintenanceDateReleased,
    surety,
    meeting,
    actionRequired,
    isPaperless,
    ...editorTracking(req)
  }) as Model<Types.BondInterface> & Types.BondInterface

  res.status(201).json({
    success: true,
    msg: 'Bond Created',
    data: record
  })
})

//@desc    Update bond
//@route   PUT /api/v2/sureties/bond/:uuid
//@access  Private
export const updateBond = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.BondCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondInterface }>, next: NextFunction) => {
  const { subdivision, project, bondType, bondClass, improvement, improvementType, dateEstablished, originalAmount, currentAmount, maintenanceOriginalAmount, maintenanceCurrentAmount, maintenanceDateEstablished, maintenanceDateReleased, surety, meeting, actionRequired, isPaperless } = req.body

  if(originalAmount != null && currentAmount != null && currentAmount > originalAmount) {
    return next(new ErrorResponse('Current amount cannot exceed original amount', 400))
  }

  if(maintenanceOriginalAmount != null && maintenanceCurrentAmount != null && maintenanceCurrentAmount > maintenanceOriginalAmount) {
    return next(new ErrorResponse('Maintenance current amount cannot exceed maintenance original amount', 400))
  }

  const maintenanceError = await checkMaintenanceFields(bondClass, maintenanceOriginalAmount, maintenanceCurrentAmount, maintenanceDateEstablished, maintenanceDateReleased)
  if(maintenanceError) {
    return next(new ErrorResponse(maintenanceError, 400))
  }

  const projectError = await checkProject(subdivision, project)
  if(projectError) {
    return next(new ErrorResponse(projectError, 400))
  }


  const result = await Bond.update({
    subdivision,
    project,
    bondType,
    bondClass,
    improvement,
    improvementType,
    dateEstablished,
    originalAmount,
    currentAmount,
    maintenanceOriginalAmount,
    maintenanceCurrentAmount,
    maintenanceDateEstablished,
    maintenanceDateReleased,
    surety,
    meeting,
    actionRequired,
    isPaperless,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update bond by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.BondInterface> & Types.BondInterface

  res.status(200).json({
    success: true,
    msg: 'Bond Updated',
    data
  })
})

//@desc    Delete bond
//@route   DELETE /api/v2/sureties/bond/:uuid
//@access  Private
export const deleteBond = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  // bondHistory and bondContact rows are removed by ON DELETE CASCADE in the database
  const result = await Bond.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete bond by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Bond Deleted'
  })
})

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, BondClass, BondContact, BondHistory, BondType, Contact, ContactEmail, ContactPhone, ImprovementType, Meeting, Project, Subdivision, Surety, SuretyType } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get bonds
//@route   GET /api/v2/sureties/bond
//@access  Private
export const getBonds = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(typeof req.query.subdivision === 'string') where.subdivision = req.query.subdivision
  if(typeof req.query.project === 'string') where.project = req.query.project
  if(typeof req.query.bondType === 'string') where.bondType = req.query.bondType
  if(typeof req.query.bondClass === 'string') where.bondClass = req.query.bondClass
  if(typeof req.query.improvementType === 'string') where.improvementType = req.query.improvementType
  if(typeof req.query.surety === 'string') where.surety = req.query.surety
  if(typeof req.query.meeting === 'string') where.meeting = req.query.meeting

  const records = await Bond.findAll({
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
    order: [['id', 'asc']]
  }) as (Model<Types.BondInterface> & Types.BondInterface)[]

  res.status(200).json({
    success: true,
    data: records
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
    order: [[{ model: BondHistory, as: 'BondHistories' }, 'sequence', 'asc']]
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
  const { subdivision, project, bondType, bondClass, legalDescription, improvement, improvementType, dateEstablished, originalAmount, currentAmount, expirationDate, surety, autoRenewal, lcDate, meeting, actionRequired, isPaperless } = req.body

  if(typeof originalAmount === 'number' && typeof currentAmount === 'number' && currentAmount > originalAmount) {
    return next(new ErrorResponse('Current amount cannot exceed original amount', 400))
  }


  const record = await Bond.create({
    subdivision,
    project,
    bondType,
    bondClass,
    legalDescription,
    improvement,
    improvementType,
    dateEstablished,
    originalAmount,
    currentAmount,
    expirationDate,
    surety,
    autoRenewal,
    lcDate,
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
  const { subdivision, project, bondType, bondClass, legalDescription, improvement, improvementType, dateEstablished, originalAmount, currentAmount, expirationDate, surety, autoRenewal, lcDate, meeting, actionRequired, isPaperless } = req.body

  if(typeof originalAmount === 'number' && typeof currentAmount === 'number' && currentAmount > originalAmount) {
    return next(new ErrorResponse('Current amount cannot exceed original amount', 400))
  }


  const result = await Bond.update({
    subdivision,
    project,
    bondType,
    bondClass,
    legalDescription,
    improvement,
    improvementType,
    dateEstablished,
    originalAmount,
    currentAmount,
    expirationDate,
    surety,
    autoRenewal,
    lcDate,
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

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { BondContact, Contact, ContactEmail, ContactPhone } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get bond contacts
//@route   GET /api/v2/sureties/bond-contact
//@access  Private
export const getBondContacts = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.BondContactInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(typeof req.query.bond === 'string') where.bond = req.query.bond
  if(typeof req.query.contact === 'string') where.contact = req.query.contact

  const records = await BondContact.findAll({
    where,
    include: [
      { model: Contact, as: 'contactData', attributes: { exclude: excludeEditorFields }, include: [{ model: ContactEmail, as: 'Emails', attributes: { exclude: excludeEditorFields } }, { model: ContactPhone, as: 'Phones', attributes: { exclude: excludeEditorFields } }] }
    ],
    order: [['id', 'asc']]
  }) as (Model<Types.BondContactInterface> & Types.BondContactInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get bond contact
//@route   GET /api/v2/sureties/bond-contact/:uuid
//@access  Private
export const getBondContact = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.BondContactInterface }>, next: NextFunction) => {
  const record = await BondContact.findOne({
    where: {
      uuid: req.params.uuid
    },
    include: [
      { model: Contact, as: 'contactData', attributes: { exclude: excludeEditorFields }, include: [{ model: ContactEmail, as: 'Emails', attributes: { exclude: excludeEditorFields } }, { model: ContactPhone, as: 'Phones', attributes: { exclude: excludeEditorFields } }] }
    ]
  }) as Model<Types.BondContactInterface> & Types.BondContactInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return bond contact by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create bond contact
//@route   POST /api/v2/sureties/bond-contact
//@access  Private
export const createBondContact = asyncHandler(async (req: Request<{}, {}, Types.BondContactCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondContactInterface }>, next: NextFunction) => {
  const { bond, contact } = req.body


  const record = await BondContact.create({
    bond,
    contact,
    ...editorTracking(req)
  }) as Model<Types.BondContactInterface> & Types.BondContactInterface

  res.status(201).json({
    success: true,
    msg: 'Bond contact Created',
    data: record
  })
})

//@desc    Update bond contact
//@route   PUT /api/v2/sureties/bond-contact/:uuid
//@access  Private
export const updateBondContact = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.BondContactCreationAttributes>, res: Response<ControllerResponse & { data: Types.BondContactInterface }>, next: NextFunction) => {
  const { bond, contact } = req.body


  const result = await BondContact.update({
    bond,
    contact,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update bond contact by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.BondContactInterface> & Types.BondContactInterface

  res.status(200).json({
    success: true,
    msg: 'Bond contact Updated',
    data
  })
})

//@desc    Delete bond contact
//@route   DELETE /api/v2/sureties/bond-contact/:uuid
//@access  Private
export const deleteBondContact = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await BondContact.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete bond contact by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Bond contact Deleted'
  })
})

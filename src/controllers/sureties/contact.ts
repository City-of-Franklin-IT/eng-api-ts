import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, BondContact, Contact, ContactEmail, ContactPhone, sequelize } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

const excludeEditorFields = ['createdBy', 'updatedBy', 'createdAt', 'updatedAt']

//@desc    Get contacts
//@route   GET /api/v2/sureties/contact
//@access  Private
export const getContacts = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.ContactInterface[] }>, next: NextFunction) => {
  const records = await Contact.findAll({
    include: [
      { model: ContactEmail, as: 'Emails', attributes: { exclude: excludeEditorFields } },
      { model: ContactPhone, as: 'Phones', attributes: { exclude: excludeEditorFields } }
    ],
    order: [['name', 'asc']]
  }) as (Model<Types.ContactInterface> & Types.ContactInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get contact
//@route   GET /api/v2/sureties/contact/:uuid
//@access  Private
export const getContact = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.ContactInterface }>, next: NextFunction) => {
  const record = await Contact.findOne({
    where: {
      uuid: req.params.uuid
    },
    include: [
      { model: ContactEmail, as: 'Emails', attributes: { exclude: excludeEditorFields } },
      { model: ContactPhone, as: 'Phones', attributes: { exclude: excludeEditorFields } },
      { model: BondContact, as: 'BondContacts', attributes: { exclude: excludeEditorFields }, include: [{ model: Bond, as: 'bondData', attributes: { exclude: excludeEditorFields } }] }
    ]
  }) as Model<Types.ContactInterface> & Types.ContactInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return contact by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create contact
//@route   POST /api/v2/sureties/contact
//@access  Private
export const createContact = asyncHandler(async (req: Request<{}, {}, Types.ContactCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactInterface }>, next: NextFunction) => {
  const { name, company, addressLine1, addressLine2, city, state, zip } = req.body


  const record = await Contact.create({
    name,
    company,
    addressLine1,
    addressLine2,
    city,
    state,
    zip,
    ...editorTracking(req)
  }) as Model<Types.ContactInterface> & Types.ContactInterface

  res.status(201).json({
    success: true,
    msg: 'Contact Created',
    data: record
  })
})

//@desc    Update contact
//@route   PUT /api/v2/sureties/contact/:uuid
//@access  Private
export const updateContact = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.ContactCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactInterface }>, next: NextFunction) => {
  const { name, company, addressLine1, addressLine2, city, state, zip } = req.body


  const result = await Contact.update({
    name,
    company,
    addressLine1,
    addressLine2,
    city,
    state,
    zip,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update contact by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.ContactInterface> & Types.ContactInterface

  res.status(200).json({
    success: true,
    msg: 'Contact Updated',
    data
  })
})

//@desc    Delete contact
//@route   DELETE /api/v2/sureties/contact/:uuid
//@access  Private
export const deleteContact = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  // Emails, phones and bond links belong to the contact, so they go with it
  const result = await sequelize.transaction(async transaction => {
    await ContactEmail.destroy({ where: { contact: req.params.uuid }, transaction })
    await ContactPhone.destroy({ where: { contact: req.params.uuid }, transaction })
    await BondContact.destroy({ where: { contact: req.params.uuid }, transaction })

    return Contact.destroy({ where: { uuid: req.params.uuid }, transaction })
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete contact by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Contact Deleted'
  })
})

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { ContactPhone } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get contact phones
//@route   GET /api/v2/sureties/contact-phone
//@access  Private
export const getContactPhones = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.ContactPhoneInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(typeof req.query.contact === 'string') where.contact = req.query.contact

  const records = await ContactPhone.findAll({
    where,
    order: [['phoneNumber', 'asc']]
  }) as (Model<Types.ContactPhoneInterface> & Types.ContactPhoneInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get contact phone
//@route   GET /api/v2/sureties/contact-phone/:uuid
//@access  Private
export const getContactPhone = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.ContactPhoneInterface }>, next: NextFunction) => {
  const record = await ContactPhone.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.ContactPhoneInterface> & Types.ContactPhoneInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return contact phone by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create contact phone
//@route   POST /api/v2/sureties/contact-phone
//@access  Private
export const createContactPhone = asyncHandler(async (req: Request<{}, {}, Types.ContactPhoneCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactPhoneInterface }>, next: NextFunction) => {
  const { contact, phoneNumber, extension, phoneType, isPrimary } = req.body


  const record = await ContactPhone.create({
    contact,
    phoneNumber,
    extension,
    phoneType,
    isPrimary,
    ...editorTracking(req)
  }) as Model<Types.ContactPhoneInterface> & Types.ContactPhoneInterface

  res.status(201).json({
    success: true,
    msg: 'Contact phone Created',
    data: record
  })
})

//@desc    Update contact phone
//@route   PUT /api/v2/sureties/contact-phone/:uuid
//@access  Private
export const updateContactPhone = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.ContactPhoneCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactPhoneInterface }>, next: NextFunction) => {
  const { contact, phoneNumber, extension, phoneType, isPrimary } = req.body


  const result = await ContactPhone.update({
    contact,
    phoneNumber,
    extension,
    phoneType,
    isPrimary,
    ...editorTracking(req)
  }, {
    where: {
      uuid: req.params.uuid
    },
    returning: true
  })

  const [affectedCount, affectedRows] = result

  if(affectedCount === 0) {
    return next(new ErrorResponse(`Unable to update contact phone by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.ContactPhoneInterface> & Types.ContactPhoneInterface

  res.status(200).json({
    success: true,
    msg: 'Contact phone Updated',
    data
  })
})

//@desc    Delete contact phone
//@route   DELETE /api/v2/sureties/contact-phone/:uuid
//@access  Private
export const deleteContactPhone = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await ContactPhone.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete contact phone by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Contact phone Deleted'
  })
})

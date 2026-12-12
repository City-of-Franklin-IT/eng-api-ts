import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { ContactEmail } from '@models/sureties'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get contact emails
//@route   GET /api/v2/sureties/contact-email
//@access  Private
export const getContactEmails = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.ContactEmailInterface[] }>, next: NextFunction) => {
  const where: Record<string, string> = {}

  if(typeof req.query.contact === 'string') where.contact = req.query.contact

  const records = await ContactEmail.findAll({
    where,
    order: [['email', 'asc']]
  }) as (Model<Types.ContactEmailInterface> & Types.ContactEmailInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get contact email
//@route   GET /api/v2/sureties/contact-email/:uuid
//@access  Private
export const getContactEmail = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.ContactEmailInterface }>, next: NextFunction) => {
  const record = await ContactEmail.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.ContactEmailInterface> & Types.ContactEmailInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return contact email by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create contact email
//@route   POST /api/v2/sureties/contact-email
//@access  Private
export const createContactEmail = asyncHandler(async (req: Request<{}, {}, Types.ContactEmailCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactEmailInterface }>, next: NextFunction) => {
  const { contact, email, isPrimary } = req.body


  const record = await ContactEmail.create({
    contact,
    email,
    isPrimary,
    ...editorTracking(req)
  }) as Model<Types.ContactEmailInterface> & Types.ContactEmailInterface

  res.status(201).json({
    success: true,
    msg: 'Contact email Created',
    data: record
  })
})

//@desc    Update contact email
//@route   PUT /api/v2/sureties/contact-email/:uuid
//@access  Private
export const updateContactEmail = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.ContactEmailCreationAttributes>, res: Response<ControllerResponse & { data: Types.ContactEmailInterface }>, next: NextFunction) => {
  const { contact, email, isPrimary } = req.body


  const result = await ContactEmail.update({
    contact,
    email,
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
    return next(new ErrorResponse(`Unable to update contact email by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.ContactEmailInterface> & Types.ContactEmailInterface

  res.status(200).json({
    success: true,
    msg: 'Contact email Updated',
    data
  })
})

//@desc    Delete contact email
//@route   DELETE /api/v2/sureties/contact-email/:uuid
//@access  Private
export const deleteContactEmail = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
  const result = await ContactEmail.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete contact email by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Contact email Deleted'
  })
})

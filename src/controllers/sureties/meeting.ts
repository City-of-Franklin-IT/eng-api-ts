import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Bond, Meeting, sequelize } from '@models/sureties'
import { queryString } from './utils'

// Types
import { Request, Response, NextFunction } from 'express'
import { Model } from 'sequelize'
import { ControllerResponse } from '@controllers/types'
import * as Types from '@models/sureties/types'

//@desc    Get meetings
//@route   GET /api/v2/sureties/meeting
//@access  Private
export const getMeetings = asyncHandler(async (req: Request, res: Response<ControllerResponse & { data: Types.MeetingInterface[] }>, next: NextFunction) => {
  const records = await Meeting.findAll({
    order: [['meetingDate', 'desc']]
  }) as (Model<Types.MeetingInterface> & Types.MeetingInterface)[]

  res.status(200).json({
    success: true,
    data: records
  })
})

//@desc    Get meeting
//@route   GET /api/v2/sureties/meeting/:uuid
//@access  Private
export const getMeeting = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data: Types.MeetingInterface }>, next: NextFunction) => {
  const record = await Meeting.findOne({
    where: {
      uuid: req.params.uuid
    }
  }) as Model<Types.MeetingInterface> & Types.MeetingInterface

  if(!record) {
    return next(new ErrorResponse(`Unable to return meeting by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    data: record
  })
})

//@desc    Create meeting
//@route   POST /api/v2/sureties/meeting
//@access  Private
export const createMeeting = asyncHandler(async (req: Request<{}, {}, Types.MeetingCreationAttributes>, res: Response<ControllerResponse & { data: Types.MeetingInterface }>, next: NextFunction) => {
  const { meetingDate, reminderDate, name } = req.body


  const record = await Meeting.create({
    meetingDate,
    reminderDate,
    name,
    ...editorTracking(req)
  }) as Model<Types.MeetingInterface> & Types.MeetingInterface

  res.status(201).json({
    success: true,
    msg: 'Meeting Created',
    data: record
  })
})

//@desc    Update meeting
//@route   PUT /api/v2/sureties/meeting/:uuid
//@access  Private
export const updateMeeting = asyncHandler(async (req: Request<{ uuid: string }, {}, Types.MeetingCreationAttributes>, res: Response<ControllerResponse & { data: Types.MeetingInterface }>, next: NextFunction) => {
  const { meetingDate, reminderDate, name } = req.body


  const result = await Meeting.update({
    meetingDate,
    reminderDate,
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
    return next(new ErrorResponse(`Unable to update meeting by uuid ${ req.params.uuid }`, 404))
  }

  const data = affectedRows[0] as Model<Types.MeetingInterface> & Types.MeetingInterface

  res.status(200).json({
    success: true,
    msg: 'Meeting Updated',
    data
  })
})

//@desc    Delete meeting
//@route   DELETE /api/v2/sureties/meeting/:uuid
//@query   detach: "true" to remove the meeting from every bond that references it and delete it,
//@query           in one transaction. Without it, a meeting still assigned to bonds is refused
//@query           with a 409. Bonds are never deleted.
//@access  Private
export const deleteMeeting = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse & { data?: { bonds: number } }>, next: NextFunction) => {
  if(queryString(req.query.detach) === 'true') {
    const { updatedBy } = editorTracking(req)

    const data = await sequelize.transaction(async transaction => {
      const meeting = await Meeting.findOne({ where: { uuid: req.params.uuid }, attributes: ['uuid'], transaction })

      if(!meeting) {
        throw new ErrorResponse(`Unable to delete meeting by uuid ${ req.params.uuid }`, 404)
      }

      const [bonds] = await Bond.update({ meeting: null, updatedBy }, { where: { meeting: req.params.uuid }, transaction })

      await Meeting.destroy({ where: { uuid: req.params.uuid }, transaction })

      return { bonds }
    })

    return res.status(200).json({
      success: true,
      msg: 'Meeting Deleted',
      data
    })
  }

  const bonds = await Bond.count({ where: { meeting: req.params.uuid } })

  if(bonds > 0) {
    return next(new ErrorResponse(`Meeting is assigned to ${ bonds } bond${ bonds === 1 ? '' : 's' }. Remove it from ${ bonds === 1 ? 'it' : 'them' } first`, 409))
  }

  const result = await Meeting.destroy({
    where: {
      uuid: req.params.uuid
    }
  })

  if(result === 0) {
    return next(new ErrorResponse(`Unable to delete meeting by uuid ${ req.params.uuid }`, 404))
  }

  res.status(200).json({
    success: true,
    msg: 'Meeting Deleted'
  })
})

import asyncHandler from '@middleware/async'
import { ErrorResponse } from '@utils/errorResponse'
import editorTracking from '@utils/editorTracking'
import { Meeting } from '@models/sureties'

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
//@access  Private
export const deleteMeeting = asyncHandler(async (req: Request<{ uuid: string }>, res: Response<ControllerResponse>, next: NextFunction) => {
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

import { ErrorResponse } from '../../utils/errorResponse'

// Types
import { Response, Request, NextFunction } from 'express'
import { ValidationError } from 'sequelize'
import { ErrorWithStatus, SequelizeErrorWithStatus } from './types'

export default (err: ErrorWithStatus | SequelizeErrorWithStatus, req: Request, res: Response, next: NextFunction) => {
  let error = { ...err }

  if(err.name === 'SequelizeValidationError') {
    const validationError = err as unknown as ValidationError
    error.message = validationError.errors[0].message
    error = new ErrorResponse(error.message, (err as any).statusCode || 500)
  } else if(err.name === 'SequelizeForeignKeyConstraintError') {
    // Insert/update pointing at a missing record, or delete of a record still in use
    const message = req.method === 'DELETE' ?
      'This record is still in use by other records' :
      'A referenced record does not exist'
    error = new ErrorResponse(message, req.method === 'DELETE' ? 409 : 400)
  } else {
    error = new ErrorResponse(err.message, (err as any).statusCode || 500)
  }

  req.log.error({ err }, error.message || 'Server Error')

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  })
}
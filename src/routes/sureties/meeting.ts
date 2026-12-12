import { Router } from 'express'
import { getMeetings, getMeeting, createMeeting, updateMeeting, deleteMeeting } from '@controllers/sureties/meeting'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getMeetings)
  .post(requireWrite("sureties"), createMeeting)

router
  .route('/:uuid')
  .get(getMeeting)
  .put(requireWrite("sureties"), updateMeeting)
  .delete(requireWrite("sureties"), deleteMeeting)

export default router

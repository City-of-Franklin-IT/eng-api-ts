import { Router } from 'express'
import { getContactEmails, getContactEmail, createContactEmail, updateContactEmail, deleteContactEmail } from '@controllers/sureties/contactEmail'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getContactEmails)
  .post(requireWrite("sureties"), createContactEmail)

router
  .route('/:uuid')
  .get(getContactEmail)
  .put(requireWrite("sureties"), updateContactEmail)
  .delete(requireWrite("sureties"), deleteContactEmail)

export default router

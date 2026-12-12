import { Router } from 'express'
import { getContacts, getContact, createContact, updateContact, deleteContact } from '@controllers/sureties/contact'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getContacts)
  .post(requireWrite("sureties"), createContact)

router
  .route('/:uuid')
  .get(getContact)
  .put(requireWrite("sureties"), updateContact)
  .delete(requireWrite("sureties"), deleteContact)

export default router

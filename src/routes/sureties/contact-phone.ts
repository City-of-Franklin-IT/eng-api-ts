import { Router } from 'express'
import { getContactPhones, getContactPhone, createContactPhone, updateContactPhone, deleteContactPhone } from '@controllers/sureties/contactPhone'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getContactPhones)
  .post(requireWrite("sureties"), createContactPhone)

router
  .route('/:uuid')
  .get(getContactPhone)
  .put(requireWrite("sureties"), updateContactPhone)
  .delete(requireWrite("sureties"), deleteContactPhone)

export default router

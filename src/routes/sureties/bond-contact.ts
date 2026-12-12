import { Router } from 'express'
import { getBondContacts, getBondContact, createBondContact, updateBondContact, deleteBondContact } from '@controllers/sureties/bondContact'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getBondContacts)
  .post(requireWrite("sureties"), createBondContact)

router
  .route('/:uuid')
  .get(getBondContact)
  .put(requireWrite("sureties"), updateBondContact)
  .delete(requireWrite("sureties"), deleteBondContact)

export default router

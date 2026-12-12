import { Router } from 'express'
import { getBondTypes, getBondType, createBondType, updateBondType, deleteBondType } from '@controllers/sureties/bondType'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getBondTypes)
  .post(requireWrite("sureties"), createBondType)

router
  .route('/:uuid')
  .get(getBondType)
  .put(requireWrite("sureties"), updateBondType)
  .delete(requireWrite("sureties"), deleteBondType)

export default router

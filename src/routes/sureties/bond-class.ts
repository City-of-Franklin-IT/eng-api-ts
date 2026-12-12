import { Router } from 'express'
import { getBondClasss, getBondClass, createBondClass, updateBondClass, deleteBondClass } from '@controllers/sureties/bondClass'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getBondClasss)
  .post(requireWrite("sureties"), createBondClass)

router
  .route('/:uuid')
  .get(getBondClass)
  .put(requireWrite("sureties"), updateBondClass)
  .delete(requireWrite("sureties"), deleteBondClass)

export default router

import { Router } from 'express'
import { getBonds, getBond, createBond, updateBond, deleteBond } from '@controllers/sureties/bond'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getBonds)
  .post(requireWrite("sureties"), createBond)

router
  .route('/:uuid')
  .get(getBond)
  .put(requireWrite("sureties"), updateBond)
  .delete(requireWrite("sureties"), deleteBond)

export default router

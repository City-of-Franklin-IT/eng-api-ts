import { Router } from 'express'
import { getSureties, getSurety, createSurety, updateSurety, deleteSurety, setSuretyBonds } from '@controllers/sureties/surety'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getSureties)
  .post(requireWrite("sureties"), createSurety)

router
  .route('/:uuid')
  .get(getSurety)
  .put(requireWrite("sureties"), updateSurety)
  .delete(requireWrite("sureties"), deleteSurety)

router
  .route('/:uuid/bonds')
  .put(requireWrite("sureties"), setSuretyBonds)

export default router

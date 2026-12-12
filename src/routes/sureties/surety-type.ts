import { Router } from 'express'
import { getSuretyTypes, getSuretyType, createSuretyType, updateSuretyType, deleteSuretyType } from '@controllers/sureties/suretyType'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getSuretyTypes)
  .post(requireWrite("sureties"), createSuretyType)

router
  .route('/:uuid')
  .get(getSuretyType)
  .put(requireWrite("sureties"), updateSuretyType)
  .delete(requireWrite("sureties"), deleteSuretyType)

export default router

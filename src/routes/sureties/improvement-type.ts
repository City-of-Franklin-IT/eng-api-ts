import { Router } from 'express'
import { getImprovementTypes, getImprovementType, createImprovementType, updateImprovementType, deleteImprovementType } from '@controllers/sureties/improvementType'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getImprovementTypes)
  .post(requireWrite("sureties"), createImprovementType)

router
  .route('/:uuid')
  .get(getImprovementType)
  .put(requireWrite("sureties"), updateImprovementType)
  .delete(requireWrite("sureties"), deleteImprovementType)

export default router

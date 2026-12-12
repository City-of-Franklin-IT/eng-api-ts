import { Router } from 'express'
import { getSubdivisions, getSubdivision, createSubdivision, updateSubdivision, deleteSubdivision } from '@controllers/sureties/subdivision'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getSubdivisions)
  .post(requireWrite("sureties"), createSubdivision)

router
  .route('/:uuid')
  .get(getSubdivision)
  .put(requireWrite("sureties"), updateSubdivision)
  .delete(requireWrite("sureties"), deleteSubdivision)

export default router

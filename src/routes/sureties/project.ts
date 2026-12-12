import { Router } from 'express'
import { getProjects, getProject, createProject, updateProject, deleteProject } from '@controllers/sureties/project'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getProjects)
  .post(requireWrite("sureties"), createProject)

router
  .route('/:uuid')
  .get(getProject)
  .put(requireWrite("sureties"), updateProject)
  .delete(requireWrite("sureties"), deleteProject)

export default router

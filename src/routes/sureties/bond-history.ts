import { Router } from 'express'
import { getBondHistory, getBondHistoryEntry, createBondHistoryEntry, updateBondHistoryEntry, deleteBondHistoryEntry } from '@controllers/sureties/bondHistory'
import { entra } from '@middleware/auth'
import { requireWrite } from '@utils/requireRole'

const router = Router()

router.use(entra)

router
  .route('/')
  .get(getBondHistory)
  .post(requireWrite("sureties"), createBondHistoryEntry)

router
  .route('/:uuid')
  .get(getBondHistoryEntry)
  .put(requireWrite("sureties"), updateBondHistoryEntry)
  .delete(requireWrite("sureties"), deleteBondHistoryEntry)

export default router

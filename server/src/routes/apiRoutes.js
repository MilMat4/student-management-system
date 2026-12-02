import { Router } from 'express'
import { create, get, health, list, remove, update } from '../controllers/apiController.js'

const router = Router()

router.get('/health', health)
router.get('/:resource', list)
router.get('/:resource/:id', get)
router.post('/:resource', create)
router.put('/:resource/:id', update)
router.delete('/:resource/:id', remove)

export default router

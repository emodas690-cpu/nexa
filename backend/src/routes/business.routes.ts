import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { getBusiness, updateBusiness } from '../controllers/business.controller'

const businessRouter = Router()

businessRouter.get('/', authenticate, getBusiness)
businessRouter.put('/', authenticate, updateBusiness)

export { businessRouter }

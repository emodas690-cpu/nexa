import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { listMovements, createMovement } from '../controllers/inventory.controller'

const inventoryRouter = Router()
inventoryRouter.use(authenticate)

inventoryRouter.get('/movements', listMovements)
inventoryRouter.post('/movements', createMovement)

export { inventoryRouter }

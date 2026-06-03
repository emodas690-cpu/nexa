import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import {
  listCategories,
  createCategory,
  getCategory,
  updateCategory,
  deleteCategory
} from '../controllers/category.controller'

const categoryRouter = Router()
categoryRouter.use(authenticate)
categoryRouter.get('/', listCategories)
categoryRouter.post('/', createCategory)
categoryRouter.get('/:id', getCategory)
categoryRouter.put('/:id', updateCategory)
categoryRouter.delete('/:id', deleteCategory)

export { categoryRouter }

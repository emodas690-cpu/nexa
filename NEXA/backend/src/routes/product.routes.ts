import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct
} from '../controllers/product.controller'

const productRouter = Router()
productRouter.use(authenticate)
productRouter.get('/', listProducts)
productRouter.post('/', createProduct)
productRouter.get('/:id', getProduct)
productRouter.put('/:id', updateProduct)
productRouter.delete('/:id', deleteProduct)

export { productRouter }

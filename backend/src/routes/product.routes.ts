import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct
} from '../controllers/product.controller'
import { sellProduct, uploadProductImage, uploadImageMiddleware } from '../controllers/product.controller'
import { getProductBarcodeImage } from '../controllers/product.controller'

const productRouter = Router()
productRouter.use(authenticate)
productRouter.get('/', listProducts)
productRouter.post('/', createProduct)
productRouter.get('/:id', getProduct)
productRouter.put('/:id', updateProduct)
productRouter.delete('/:id', deleteProduct)
productRouter.post('/:id/sell', sellProduct)
productRouter.post('/:id/image', uploadImageMiddleware, uploadProductImage)
productRouter.get('/:id/barcode', getProductBarcodeImage)

export { productRouter }

import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import * as productService from '../services/product.service'
import { logInfo, logError } from '../services/logger.service'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'
import bwipjs from 'bwip-js'

const productIdSchema = z.object({
  id: z.preprocess((value) => Number(value), z.number().int().positive())
})

const productCreateSchema = z.object({
  name: z.string().min(1),
  sku: z.string().optional(),
  description: z.string().optional().nullable(),
  price: z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), z.number().nonnegative()),
  inventory: z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), z.number().int().nonnegative()),
  costPrice: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') return undefined
    return typeof value === 'string' ? Number(value) : value
  }, z.number().nonnegative().optional()),
  imageUrl: z.string().optional().nullable(),
  batchNumber: z.string().optional().nullable(),
  barcode: z.string().optional().nullable(),
  categoryId: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return undefined
    }
    return Number(value)
  }, z.number().int().positive().optional())
})

const productUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  sku: z.string().optional(),
  description: z.string().optional().nullable(),
  price: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return undefined
    }
    return typeof value === 'string' ? Number(value) : value
  }, z.number().nonnegative().optional()),
  inventory: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return undefined
    }
    return typeof value === 'string' ? Number(value) : value
  }, z.number().int().nonnegative().optional()),
  costPrice: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') return undefined
    return typeof value === 'string' ? Number(value) : value
  }, z.number().nonnegative().optional()),
  imageUrl: z.string().optional().nullable(),
  batchNumber: z.string().optional().nullable(),
  barcode: z.string().optional().nullable(),
  categoryId: z.preprocess((value) => {
    if (value === undefined || value === '') {
      return undefined
    }
    if (value === null) {
      return null
    }
    return Number(value)
  }, z.union([z.number().int().positive(), z.null()]).optional())
})

// multer memory storage for image uploads
const storage = multer.memoryStorage()
const upload = multer({ storage })

// accept either `image` or `file` field names from different clients
export function uploadImageMiddleware(req: any, res: Response, next: any) {
  const singleImage = upload.single('image')
  const singleFile = upload.single('file')

  singleImage(req, res, function (err: any) {
    if (err) return next(err)
    if ((req as any).file) return next()
    // try alternate field name
    singleFile(req, res, next)
  })
}

const productListQuerySchema = z.object({
  q: z.string().optional(),
  categoryId: z.preprocess((value) => {
    if (value === undefined || value === null || value === '') {
      return undefined
    }
    return Number(value)
  }, z.number().int().positive().optional())
})

export async function listProducts(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.list.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parseResult = productListQuerySchema.safeParse(req.query)
  if (!parseResult.success) {
    logError('product.list.invalid_query', { businessId, query: req.query })
    return res.status(400).json({ error: parseResult.error.flatten() })
  }

  try {
    logInfo('product.list.request', { businessId, filters: parseResult.data })
    const products = await productService.listProducts(businessId, parseResult.data)
    logInfo('product.list.success', { businessId, count: products.length })
    return res.json(products)
  } catch (err: any) {
    logError('product.list.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function createProduct(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.create.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parseResult = productCreateSchema.safeParse(req.body)
  if (!parseResult.success) {
    logError('product.create.invalid_payload', { businessId, body: req.body })
    return res.status(400).json({ error: parseResult.error.flatten() })
  }

  try {
    const product = await productService.createProduct(parseResult.data, businessId)
    if (!product) {
      logError('product.create.invalid_category', { businessId, categoryId: parseResult.data.categoryId })
      return res.status(400).json({ error: 'Category does not exist or is not part of your business' })
    }

    logInfo('product.create.success', { businessId, productId: product.id })
    return res.status(201).json(product)
  } catch (err: any) {
    logError('product.create.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function getProduct(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.get.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = productIdSchema.safeParse(req.params)
  if (!parsed.success) {
    logError('product.get.invalid_params', { businessId, params: req.params })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  try {
    const product = await productService.getProductById(parsed.data.id, businessId)
    if (!product) {
      logInfo('product.get.not_found', { businessId, productId: parsed.data.id })
      return res.status(404).json({ error: 'Product not found' })
    }

    logInfo('product.get.success', { businessId, productId: parsed.data.id })
    return res.json(product)
  } catch (err: any) {
    logError('product.get.failed', { error: err.message, stack: err.stack, businessId, productId: parsed.data.id })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateProduct(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.update.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const idParse = productIdSchema.safeParse(req.params)
  if (!idParse.success) {
    logError('product.update.invalid_params', { businessId, params: req.params })
    return res.status(400).json({ error: idParse.error.flatten() })
  }

  const bodyParse = productUpdateSchema.safeParse(req.body)
  if (!bodyParse.success) {
    logError('product.update.invalid_payload', { businessId, productId: idParse.data.id, body: req.body })
    return res.status(400).json({ error: bodyParse.error.flatten() })
  }

  try {
    const product = await productService.updateProduct(idParse.data.id, bodyParse.data, businessId)
    if (!product) {
      logInfo('product.update.not_found', { businessId, productId: idParse.data.id })
      return res.status(404).json({ error: 'Product not found or invalid category/business scope' })
    }

    logInfo('product.update.success', { businessId, productId: idParse.data.id })
    return res.json(product)
  } catch (err: any) {
    logError('product.update.failed', { error: err.message, stack: err.stack, businessId, productId: idParse.data.id })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function sellProduct(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const idParse = productIdSchema.safeParse(req.params)
  if (!idParse.success) return res.status(400).json({ error: idParse.error.flatten() })

  const qty = Number(req.body.quantity || 1)
  if (!Number.isInteger(qty) || qty <= 0) return res.status(400).json({ error: 'Invalid quantity' })

  try {
    const rec = await productService.sellProduct(idParse.data.id, qty, businessId)
    if (!rec) return res.status(404).json({ error: 'Product not found' })
    return res.json(rec)
  } catch (e: any) {
    console.error('[product] sell error', e)
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function uploadProductImage(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const idParse = productIdSchema.safeParse(req.params)
  if (!idParse.success) return res.status(400).json({ error: idParse.error.flatten() })

  const anyReq = req as any
  const file = anyReq.file
  if (!file) return res.status(400).json({ error: 'Missing image file' })

  try {
    const UPLOADS_DIR = path.join(process.cwd(), 'uploads', 'products')
    await fs.mkdir(UPLOADS_DIR, { recursive: true })
    const ext = path.extname(file.originalname) || ''
    const storedName = `prod-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`
    const storedPath = path.join(UPLOADS_DIR, storedName)
    await fs.writeFile(storedPath, file.buffer)
    const url = `/uploads/products/${encodeURIComponent(storedName)}`

    // update product record
    const updated = await productService.updateProduct(idParse.data.id, { imageUrl: url }, businessId)
    if (!updated) return res.status(404).json({ error: 'Product not found' })

    return res.status(201).json({ imageUrl: url })
  } catch (e: any) {
    console.error('[product] upload image error', e)
    return res.status(500).json({ error: 'Could not save image' })
  }
}

export async function getProductBarcodeImage(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const idParse = productIdSchema.safeParse(req.params)
  if (!idParse.success) return res.status(400).json({ error: idParse.error.flatten() })

  try {
    const product = await productService.getProductById(idParse.data.id, businessId)
    if (!product) return res.status(404).json({ error: 'Product not found' })

    // determine code to render
    const code = product.barcode ?? `${product.id}-${product.batchNumber ?? Date.now()}`

    // generate PNG using bwip-js
    const png = await bwipjs.toBuffer({
      bcid: 'code128',
      text: String(code),
      scale: 3,
      height: 10,
      includetext: true,
      textxalign: 'center'
    })

    // if barcode not stored, save it
    if (!product.barcode) {
      await productService.updateProduct(product.id, { barcode: code }, businessId)
    }

    res.setHeader('Content-Type', 'image/png')
    return res.send(png)
  } catch (e: any) {
    console.error('[product] barcode generation error', e)
    return res.status(500).json({ error: 'Could not generate barcode' })
  }
}

export async function deleteProduct(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.delete.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = productIdSchema.safeParse(req.params)
  if (!parsed.success) {
    logError('product.delete.invalid_params', { businessId, params: req.params })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  try {
    const product = await productService.deleteProduct(parsed.data.id, businessId)
    if (!product) {
      logInfo('product.delete.not_found', { businessId, productId: parsed.data.id })
      return res.status(404).json({ error: 'Product not found' })
    }

    logInfo('product.delete.success', { businessId, productId: parsed.data.id })
    return res.status(204).send()
  } catch (err: any) {
    logError('product.delete.failed', { error: err.message, stack: err.stack, businessId, productId: parsed.data.id })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

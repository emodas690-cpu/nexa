import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import * as productService from '../services/product.service'
import { logInfo, logError } from '../services/logger.service'

const productIdSchema = z.object({
  id: z.preprocess((value) => Number(value), z.number().int().positive())
})

const productCreateSchema = z.object({
  name: z.string().min(1),
  sku: z.string().optional(),
  description: z.string().optional().nullable(),
  price: z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), z.number().nonnegative()),
  inventory: z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), z.number().int().nonnegative()),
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

export async function listProducts(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('product.list.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    logInfo('product.list.request', { businessId })
    const products = await productService.listProducts(businessId)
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

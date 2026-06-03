import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import * as categoryService from '../services/category.service'

const categoryIdSchema = z.object({
  id: z.preprocess((value) => Number(value), z.number().int().positive())
})

const createCategorySchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().nullable(),
  productType: z.string().optional().nullable()
})

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  productType: z.string().optional().nullable()
})

const categoryListQuerySchema = z.object({
  q: z.string().optional()
})

export async function listCategories(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parseResult = categoryListQuerySchema.safeParse(req.query)
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() })
  }

  const categories = await categoryService.listCategories(businessId, parseResult.data)
  return res.json(categories)
}

export async function createCategory(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parseResult = createCategorySchema.safeParse(req.body)
  if (!parseResult.success) {
    return res.status(400).json({ error: parseResult.error.flatten() })
  }

  const category = await categoryService.createCategory(parseResult.data, businessId)
  return res.status(201).json(category)
}

export async function getCategory(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = categoryIdSchema.safeParse(req.params)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  const category = await categoryService.getCategoryById(parsed.data.id, businessId)
  if (!category) {
    return res.status(404).json({ error: 'Category not found' })
  }

  return res.json(category)
}

export async function updateCategory(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const idParse = categoryIdSchema.safeParse(req.params)
  if (!idParse.success) {
    return res.status(400).json({ error: idParse.error.flatten() })
  }

  const bodyParse = updateCategorySchema.safeParse(req.body)
  if (!bodyParse.success) {
    return res.status(400).json({ error: bodyParse.error.flatten() })
  }

  const category = await categoryService.updateCategory(idParse.data.id, bodyParse.data, businessId)
  if (!category) {
    return res.status(404).json({ error: 'Category not found or invalid business scope' })
  }

  return res.json(category)
}

export async function deleteCategory(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = categoryIdSchema.safeParse(req.params)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  const category = await categoryService.deleteCategory(parsed.data.id, businessId)
  if (!category) {
    return res.status(404).json({ error: 'Category not found or invalid business scope' })
  }

  return res.status(204).send()
}

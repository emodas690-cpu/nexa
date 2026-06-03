import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import * as inventoryService from '../services/inventory.service'

const createSchema = z.object({
  productId: z.preprocess((v) => Number(v), z.number().int().positive()),
  change: z.preprocess((v) => Number(v), z.number().int()),
  reason: z.string().optional().nullable()
})

export async function listMovements(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const data = await inventoryService.listMovements(businessId)
  return res.json(data)
}

export async function createMovement(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const parsed = createSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() })

  const result = await inventoryService.createMovement(parsed.data, businessId)
  if ((result as any).error) {
    return res.status(400).json({ error: (result as any).error })
  }

  return res.status(201).json(result)
}

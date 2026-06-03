import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import { prisma } from '../prisma'
import { logInfo, logError } from '../services/logger.service'

const businessUpdateSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  hours: z.string().optional()
})

export async function getBusiness(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('business.get.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const business = await prisma.business.findUnique({
      where: { id: businessId }
    })

    if (!business) {
      logError('business.get.not_found', { businessId })
      return res.status(404).json({ error: 'Business no encontrada' })
    }

    logInfo('business.get.success', { businessId })
    return res.json(business)
  } catch (err: any) {
    logError('business.get.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateBusiness(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('business.update.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = businessUpdateSchema.safeParse(req.body)
  if (!parsed.success) {
    logError('business.update.invalid_payload', { businessId, body: req.body })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  try {
    const business = await prisma.business.update({
      where: { id: businessId },
      data: parsed.data
    })

    logInfo('business.update.success', { businessId })
    return res.json(business)
  } catch (err: any) {
    logError('business.update.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

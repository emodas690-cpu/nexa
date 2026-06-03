import { Response } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import { getAIAgentConfigByBusinessId, upsertAIAgentConfigForBusinessId } from '../services/aiAgent.service'
import { logInfo, logError } from '../services/logger.service'

const aiAgentConfigSchema = z.object({
  provider: z.enum(['gemini', 'openai']).default('gemini'),
  name: z.string().min(1),
  tone: z.string().min(1),
  mainPrompt: z.string().min(1),
  welcomeMessage: z.string().optional(),
  fallbackMessage: z.string().optional(),
  model: z.string().min(1),
  temperature: z.number().min(0).max(2),
  canAccessInventory: z.boolean().default(false),
  canAccessPrices: z.boolean().default(false),
  canRecommendProducts: z.boolean().default(false)
})

export async function getAIAgentConfig(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('aiAgent.get.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const config = await getAIAgentConfigByBusinessId(businessId)
    logInfo('aiAgent.get.success', { businessId })
    return res.json(config)
  } catch (err: any) {
    logError('aiAgent.get.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateAIAgentConfig(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('aiAgent.update.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const parsed = aiAgentConfigSchema.safeParse(req.body)
  if (!parsed.success) {
    logError('aiAgent.update.invalid_payload', { businessId, body: req.body })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  try {
    const config = await upsertAIAgentConfigForBusinessId(businessId, parsed.data)
    logInfo('aiAgent.update.success', { businessId })
    return res.json(config)
  } catch (err: any) {
    logError('aiAgent.update.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

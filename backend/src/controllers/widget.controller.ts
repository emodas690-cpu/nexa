import { Response, Request } from 'express'
import { z } from 'zod'
import { AuthRequest } from '../middleware/auth.middleware'
import aiService from '../services/ai.service'
import { getAIAgentConfigByBusinessId } from '../services/aiAgent.service'
import { getWidgetConfigByBusinessId, findBusinessByPublicId, upsertWidgetConfig } from '../services/widget.service'
import { recordConversationInteraction } from '../services/conversation.service'
import { logInfo, logError, logAIResponse } from '../services/logger.service'

const payloadSchema = z.object({
  businessPublicId: z.string().optional(),
  sessionId: z.string().optional(),
  visitorName: z.string().optional(),
  visitorEmail: z.string().email().optional(),
  message: z.string().min(1),
  businessContext: z.string().optional(),
  knowledgeChunks: z.array(z.string()).optional(),
  products: z.array(z.object({ id: z.number().int(), name: z.string(), sku: z.string().optional() })).optional()
})

const widgetConfigSchema = z.object({
  businessPublicId: z.string().min(1)
})

const widgetUpdateSchema = z.object({
  primaryColor: z.string().optional(),
  position: z.enum(['left', 'right']).optional(),
  initialMessage: z.string().optional(),
  title: z.string().optional(),
  agentName: z.string().optional(),
  showBranding: z.boolean().optional()
})

export async function handleMessage(req: any, res: Response) {
  const parsed = payloadSchema.safeParse(req.body)
  if (!parsed.success) {
    logError('widget.handleMessage.invalid_payload', { body: req.body })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  const { businessPublicId, sessionId, visitorName, visitorEmail, message, businessContext, knowledgeChunks, products } = parsed.data
  const business = await findBusinessByPublicId(businessPublicId)

  if (!business) {
    logError('widget.handleMessage.business_not_found', { businessPublicId })
    return res.status(404).json({ error: 'Business not found for widget interaction' })
  }

  const isHumanRequest = /(hablar con humano|agente|atención humana|asesor|operador)/i.test(message)
  logInfo('widget.handleMessage.request', { businessPublicId, sessionId, isHumanRequest })

  try {
    const agentConfig = await getAIAgentConfigByBusinessId(business.id)
    const intent = aiService.extractIntent(message)
    const mentioned = aiService.extractMentionedProducts(message, products || [])
    const resolvedBusinessContext =
      businessContext ||
      [business.name, business.email, business.phone, business.address, business.hours]
        .filter(Boolean)
        .join('\n')

    const ai = isHumanRequest
      ? { reply: agentConfig.fallbackMessage || 'Te derivaremos con un asesor.', raw: { humanTransfer: true } }
      : await aiService.generateAIResponse({
          message,
          businessContext: resolvedBusinessContext,
          knowledgeChunks,
          products,
          agentConfig
        })

    logAIResponse({
      businessId: business.id,
      businessPublicId,
      sessionId,
      message,
      reply: ai.reply,
      raw: ai.raw
    })

    await recordConversationInteraction({
      businessId: business.id,
      sessionId,
      visitorName,
      visitorEmail,
      message,
      reply: ai.reply,
      requiresHuman: isHumanRequest
    })

    return res.json({
      reply: ai.reply,
      intent,
      mentionedProducts: mentioned,
      raw: ai.raw
    })
  } catch (err: any) {
    logError('widget.handleMessage.failed', { error: err.message, stack: err.stack, businessPublicId, sessionId })
    return res.status(500).json({ error: err.message || String(err) })
  }
}

export async function getWidgetConfig(req: Request, res: Response) {
  const parsed = widgetConfigSchema.safeParse(req.params)
  if (!parsed.success) {
    logError('widget.getConfig.invalid_params', { params: req.params })
    return res.status(400).json({ error: parsed.error.flatten() })
  }

  const { businessPublicId } = parsed.data
  const business = await findBusinessByPublicId(businessPublicId)
  if (!business) {
    logError('widget.getConfig.business_not_found', { businessPublicId })
    return res.status(404).json({ error: 'Widget configuration not found' })
  }

  const config = await getWidgetConfigByBusinessId(business.id)
  logInfo('widget.getConfig.success', { businessId: business.id, businessPublicId })
  return res.json(config)
}

export async function getWidgetConfigForBusiness(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('widget.getConfigForBusiness.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const config = await getWidgetConfigByBusinessId(businessId)
    logInfo('widget.getConfigForBusiness.success', { businessId })
    return res.json(config)
  } catch (err: any) {
    logError('widget.getConfigForBusiness.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

export async function updateWidgetConfigForBusiness(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    logError('widget.updateConfig.unauthorized')
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const bodyParse = widgetUpdateSchema.safeParse(req.body)
  if (!bodyParse.success) {
    logError('widget.updateConfig.invalid_payload', { businessId, body: req.body })
    return res.status(400).json({ error: bodyParse.error.flatten() })
  }

  try {
    const config = await upsertWidgetConfig(businessId, bodyParse.data)
    logInfo('widget.updateConfig.success', { businessId })
    return res.json(config)
  } catch (err: any) {
    logError('widget.updateConfig.failed', { error: err.message, stack: err.stack, businessId })
    return res.status(500).json({ error: 'Internal server error' })
  }
}

import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { getAIAgentConfig, updateAIAgentConfig } from '../controllers/aiAgent.controller'

const aiAgentRouter = Router()

aiAgentRouter.get('/', authenticate, getAIAgentConfig)
aiAgentRouter.put('/', authenticate, updateAIAgentConfig)

export { aiAgentRouter }

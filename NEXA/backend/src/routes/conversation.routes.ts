import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import { listConversations } from '../controllers/conversation.controller'

const conversationRouter = Router()

conversationRouter.get('/', authenticate, listConversations)

export { conversationRouter }

import express from 'express'
import { authenticate } from '../middleware/auth.middleware'
import * as controller from '../controllers/knowledge.controller'

export const knowledgeRouter = express.Router()

knowledgeRouter.get('/', authenticate, controller.listKnowledge)
knowledgeRouter.post('/upload', authenticate, controller.uploadMiddleware, controller.uploadKnowledge)
knowledgeRouter.delete('/:id', authenticate, controller.deleteKnowledge)
knowledgeRouter.get('/:id/signed', authenticate, controller.getSignedUrl)

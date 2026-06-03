import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { authenticate } from '../middleware/auth.middleware'
import {
  handleMessage,
  getWidgetConfig,
  getWidgetConfigForBusiness,
  updateWidgetConfigForBusiness
} from '../controllers/widget.controller'

const widgetRouter = Router()

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
})

const authenticatedLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
})

// Public endpoint for widget configuration and messages
widgetRouter.get('/config/:businessPublicId', publicLimiter, getWidgetConfig)
widgetRouter.post('/messages', publicLimiter, handleMessage)

// Protected endpoints for admin dashboard to manage widget settings
widgetRouter.get('/config', authenticatedLimiter, authenticate, getWidgetConfigForBusiness)
widgetRouter.put('/config', authenticatedLimiter, authenticate, updateWidgetConfigForBusiness)

export { widgetRouter }

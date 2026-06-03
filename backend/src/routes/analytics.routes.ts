import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware'
import {
  getAnalyticsDashboard,
  getAnalyticsQuestions,
  getAnalyticsProducts
} from '../controllers/analytics.controller'

const analyticsRouter = Router()

analyticsRouter.get('/dashboard', authenticate, getAnalyticsDashboard)
analyticsRouter.get('/questions', authenticate, getAnalyticsQuestions)
analyticsRouter.get('/products', authenticate, getAnalyticsProducts)

export { analyticsRouter }

import { Response } from 'express'
import { AuthRequest } from '../middleware/auth.middleware'
import {
  getDashboardAnalytics,
  getProductMentionMetrics,
  getRecentVisitorQuestions
} from '../services/analytics.service'

export async function getAnalyticsDashboard(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const metrics = await getDashboardAnalytics(businessId)
  return res.json(metrics)
}

export async function getAnalyticsQuestions(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const questions = await getRecentVisitorQuestions(businessId)
  return res.json({ questions })
}

export async function getAnalyticsProducts(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const products = await getProductMentionMetrics(businessId)
  return res.json(products)
}

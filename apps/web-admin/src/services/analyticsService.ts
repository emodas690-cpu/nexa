import { get } from '../apiClient'

export interface DashboardMetrics {
  totalConversations: number
  openConversations: number
  closedConversations: number
  recentVisitorQuestions: number
  averageMessagesPerConversation: number
}

export interface QuestionItem {
  id: number
  text: string
  createdAt: string
  conversationId: number
  status: string
  visitorName?: string | null
  visitorEmail?: string | null
}

export interface ProductMentionMetric {
  id: number
  name: string
  mentions: number
  lastMentionedAt: string | null
}

export interface AnalyticsQuestionsResult {
  questions: QuestionItem[]
}

export interface AnalyticsProductsResult {
  topProducts: ProductMentionMetric[]
  totalMentionedProducts: number
}

export function getDashboard(): Promise<DashboardMetrics> {
  return get<DashboardMetrics>('/analytics/dashboard')
}

export function getAnalyticsQuestions(): Promise<AnalyticsQuestionsResult> {
  return get<AnalyticsQuestionsResult>('/analytics/questions')
}

export function getAnalyticsProducts(): Promise<AnalyticsProductsResult> {
  return get<AnalyticsProductsResult>('/analytics/products')
}

import { get, put } from '../apiClient'

export type AIProvider = 'gemini' | 'openai'

export interface AIAgentConfig {
  provider: AIProvider
  name: string
  tone: string
  mainPrompt: string
  welcomeMessage?: string | null
  fallbackMessage?: string | null
  model: string
  temperature: number
  canAccessInventory: boolean
  canAccessPrices: boolean
  canRecommendProducts: boolean
}

export function getAIAgentConfig(): Promise<AIAgentConfig> {
  return get<AIAgentConfig>('/ai-agent')
}

export function updateAIAgentConfig(payload: AIAgentConfig): Promise<AIAgentConfig> {
  return put<AIAgentConfig>('/ai-agent', payload)
}

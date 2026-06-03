import { get } from '../apiClient'

export interface ConversationMessage {
  id: number
  sender: 'visitor' | 'assistant'
  text: string
  createdAt: string
}

export interface Conversation {
  id: number
  visitorName?: string | null
  visitorEmail?: string | null
  status: string
  requiresHuman: boolean
  createdAt: string
  messages: ConversationMessage[]
}

export interface PaginatedConversations {
  conversations: Conversation[]
  page: number
  limit: number
  total: number
}

export function getConversations(page = 1, limit = 10): Promise<PaginatedConversations> {
  return get<PaginatedConversations>(`/conversations?page=${page}&limit=${limit}`)
}

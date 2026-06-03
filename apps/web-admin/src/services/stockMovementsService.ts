import { get, post } from '../apiClient'

export interface MovementProduct {
  id: number
  name: string
}

export interface Movement {
  id: number
  product: MovementProduct | null
  change: number
  previousStock: number
  newStock: number
  reason?: string | null
  createdAt: string
}

export interface CreateMovementInput {
  productId: number
  change: number
  reason?: string | null
}

export function getMovements(): Promise<Movement[]> {
  return get<Movement[]>('/inventory/movements')
}

export function createMovement(payload: CreateMovementInput): Promise<Movement> {
  return post<Movement>('/inventory/movements', payload)
}

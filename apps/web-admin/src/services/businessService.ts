import { get, put } from '../apiClient'

export interface Business {
  id: number
  name: string
  email?: string | null
  phone?: string | null
  address?: string | null
  hours?: string | null
  currency?: string | null
}

export interface BusinessUpdateInput {
  name: string
  email?: string
  phone?: string
  address?: string
  hours?: string
  currency?: string
}

export function getBusiness(): Promise<Business> {
  return get<Business>('/business')
}

export function updateBusiness(payload: BusinessUpdateInput): Promise<Business> {
  return put<Business>('/business', payload)
}

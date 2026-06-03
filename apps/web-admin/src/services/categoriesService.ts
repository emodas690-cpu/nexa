import { del, get, post, put } from '../apiClient'

export interface Category {
  id: number
  name: string
  description?: string | null
  productType?: string | null
}

export interface CategoryCreateInput {
  name: string
  description?: string | null
  productType?: string | null
}

export interface CategoryQueryParams {
  q?: string
}

export function getCategories(params?: CategoryQueryParams): Promise<Category[]> {
  const query = new URLSearchParams()
  if (params?.q) query.set('q', params.q)
  const path = query.toString() ? `/categories?${query.toString()}` : '/categories'
  return get<Category[]>(path)
}

export function createCategory(payload: CategoryCreateInput): Promise<Category> {
  return post<Category>('/categories', payload)
}

export function updateCategory(id: number, payload: CategoryCreateInput): Promise<Category> {
  return put<Category>(`/categories/${id}`, payload)
}

export function deleteCategory(id: number): Promise<void> {
  return del<void>(`/categories/${id}`)
}

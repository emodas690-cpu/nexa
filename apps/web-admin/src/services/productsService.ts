import { del, get, post, put } from '../apiClient'

export interface Product {
  id: number
  name: string
  sku?: string | null
  price: number
  inventory: number
  costPrice?: number | null
  imageUrl?: string | null
  batchNumber?: string | null
  barcode?: string | null
  description?: string | null
  categoryId?: number | null
  category?: { id: number; name: string } | null
}

export interface ProductCreateInput {
  name: string
  sku?: string
  description?: string | null
  price: number
  inventory: number
  costPrice?: number
  imageUrl?: string
  batchNumber?: string
  barcode?: string
  categoryId?: number
}

export interface ProductUpdateInput {
  name?: string
  sku?: string
  description?: string | null
  price?: number
  inventory?: number
  costPrice?: number
  imageUrl?: string
  batchNumber?: string
  barcode?: string
  categoryId?: number | null
}

export interface ProductQueryParams {
  q?: string
  categoryId?: number
}

export function getProducts(params?: ProductQueryParams): Promise<Product[]> {
  const query = new URLSearchParams()
  if (params?.q) query.set('q', params.q)
  if (params?.categoryId) query.set('categoryId', String(params.categoryId))
  const path = query.toString() ? `/products?${query.toString()}` : '/products'
  return get<Product[]>(path)
}

export function createProduct(product: ProductCreateInput): Promise<Product> {
  return post<Product>('/products', product)
}

export function updateProduct(id: number, product: ProductUpdateInput): Promise<Product> {
  return put<Product>(`/products/${id}`, product)
}

export function sellProduct(id: number, quantity = 1): Promise<Product> {
  return post<Product>(`/products/${id}/sell`, { quantity })
}

export async function uploadProductImage(id: number, file: File): Promise<{ imageUrl: string }>
{
  const fd = new FormData()
  fd.append('image', file)
  const resp = await fetch(`/api/products/${id}/image`, { method: 'POST', body: fd })
  if (!resp.ok) throw new Error('Upload failed')
  return resp.json()
}

export async function getProductBarcode(id: number): Promise<Blob> {
  const resp = await fetch(`/api/products/${id}/barcode`)
  if (!resp.ok) throw new Error('Failed to get barcode')
  return resp.blob()
}

export function deleteProduct(id: number): Promise<void> {
  return del<void>(`/products/${id}`)
}

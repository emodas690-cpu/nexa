import { API_BASE_URL, get, del } from '../apiClient'

export interface KnowledgeDocument {
  id: number
  title: string
  type: string
  status: string
  fileName: string
  notes?: string | null
  createdAt?: string
  url?: string
}

export function getDocuments(): Promise<KnowledgeDocument[]> {
  return get<KnowledgeDocument[]>('/knowledge')
}

export interface KnowledgeListParams {
  page?: number
  pageSize?: number
  q?: string
  type?: string
  status?: string
}

export async function getDocumentsWithParams(params: KnowledgeListParams = {}): Promise<{ items: KnowledgeDocument[]; total: number; page: number; pageSize: number }> {
  const qs = new URLSearchParams()
  if (params.page) qs.set('page', String(params.page))
  if (params.pageSize) qs.set('pageSize', String(params.pageSize))
  if (params.q) qs.set('q', params.q)
  if (params.type) qs.set('type', params.type)
  if (params.status) qs.set('status', params.status)

  const token = localStorage.getItem('nexa_auth_token')
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE_URL}/knowledge?${qs.toString()}`, { headers })
  if (!res.ok) throw new Error('Could not fetch documents')
  return res.json()
}

export async function uploadDocument(formData: FormData): Promise<KnowledgeDocument> {
  const token = localStorage.getItem('nexa_auth_token')
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE_URL}/knowledge/upload`, {
    method: 'POST',
    credentials: 'include',
    headers,
    body: formData
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Upload failed ${res.status}: ${text || res.statusText}`)
  }

  return res.json()
}

export function uploadDocumentWithProgress(formData: FormData, onProgress?: (percent: number) => void): Promise<KnowledgeDocument> {
  const token = localStorage.getItem('nexa_auth_token')
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `${API_BASE_URL}/knowledge/upload`, true)
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        const pct = Math.round((ev.loaded / ev.total) * 100)
        onProgress(pct)
      }
    }
    xhr.onreadystatechange = () => {
      if (xhr.readyState === 4) {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const json = JSON.parse(xhr.responseText)
            resolve(json)
          } catch (e) {
            reject(e)
          }
        } else {
          reject(new Error(`Upload failed ${xhr.status}: ${xhr.responseText}`))
        }
      }
    }
    xhr.onerror = (e) => reject(new Error('Network error'))
    xhr.send(formData)
  })
}

export async function getSignedUrl(id: number, expiresSeconds = 3600): Promise<{ url: string }> {
  const token = localStorage.getItem('nexa_auth_token')
  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${API_BASE_URL}/knowledge/${id}/signed?expires=${expiresSeconds}`, { headers })
  if (!res.ok) throw new Error('Could not get signed url')
  return res.json()
}

export function deleteDocument(id: number): Promise<void> {
  return del<void>(`/knowledge/${id}`)
}

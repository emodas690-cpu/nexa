import { computed, ref } from 'vue'

export const API_BASE_URL = 'http://localhost:4001/api'
const TOKEN_KEY = 'nexa_auth_token'

const loadingCount = ref(0)
let errorHandler: ((error: ApiError) => void) | null = null

export interface ApiError {
  status: number
  message: string
  path: string
}

export const isLoading = computed(() => loadingCount.value > 0)

export function setApiErrorHandler(handler: ((error: ApiError) => void) | null) {
  errorHandler = handler
}

function beginRequest() {
  loadingCount.value += 1
}

function finishRequest() {
  loadingCount.value = Math.max(0, loadingCount.value - 1)
}

function handleApiError(status: number, path: string, message: string) {
  const error: ApiError = { status, path, message }

  if (status === 401) {
    localStorage.removeItem(TOKEN_KEY)
    window.location.href = '/login'
  }

  if (status === 500) {
    errorHandler?.(error)
  }

  throw new Error(`API error ${status}: ${message}`)
}

async function fetchJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY)
  const headers = new Headers(init.headers as HeadersInit)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }

  beginRequest()

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      credentials: 'include',
      ...init,
      headers
    })

    if (!response.ok) {
      const text = await response.text()
      return handleApiError(response.status, path, text || response.statusText) as unknown as T
    }

    return response.json()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error de red'
    errorHandler?.({ status: 0, path, message })
    throw error
  } finally {
    finishRequest()
  }
}

export function get<T>(path: string): Promise<T> {
  return fetchJson<T>(path, { method: 'GET' })
}

export function post<T>(path: string, body: unknown): Promise<T> {
  return fetchJson<T>(path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export function put<T>(path: string, body: unknown): Promise<T> {
  return fetchJson<T>(path, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })
}

export function del<T>(path: string): Promise<T> {
  return fetchJson<T>(path, { method: 'DELETE' })
}

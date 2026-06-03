import { API_BASE_URL } from '../apiClient'

const TOKEN_KEY = 'nexa_auth_token'

export interface AuthPayload {
  token: string
  user: any
}

export async function login(email: string, password: string, remember = true): Promise<AuthPayload> {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ email, password })
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Login failed ${res.status}`)
  }

  const payload = await res.json()
  if (payload?.token && remember) {
    localStorage.setItem(TOKEN_KEY, payload.token)
  }
  return payload
}

export async function register(businessName: string, email: string, password: string, remember = true): Promise<AuthPayload> {
  const res = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ businessName, email, password })
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.error || `Register failed ${res.status}`)
  }

  const payload = await res.json()
  if (payload?.token && remember) {
    localStorage.setItem(TOKEN_KEY, payload.token)
  }
  return payload
}

export function logout() {
  localStorage.removeItem(TOKEN_KEY)
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

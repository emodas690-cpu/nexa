import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'nexa_auth_token'

type UserRole = 'Owner' | 'Admin' | 'Agent' | 'Viewer'

interface BusinessInfo {
  id: number
  name: string
}

interface UserInfo {
  id: number
  name: string
  email: string
  role: UserRole
  business: BusinessInfo
}

function createLocalUser(email: string): UserInfo {
  return {
    id: 1,
    name: 'Admin',
    email: email || 'demo@nexa.com',
    role: 'Admin',
    business: {
      id: 1,
      name: 'NEXA Demo'
    }
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(localStorage.getItem(STORAGE_KEY) || '')
  const user = ref<UserInfo | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value))
  const role = computed<UserRole>(() => user.value?.role ?? 'Viewer')
  const canManageProducts = computed(() => ['Owner', 'Admin'].includes(role.value))

  function setToken(value: string | null, persist = true) {
    if (!value) {
      token.value = ''
      localStorage.removeItem(STORAGE_KEY)
      return
    }
    token.value = value
    if (persist) {
      localStorage.setItem(STORAGE_KEY, value)
    }
  }

  async function fetchMe() {
    if (!token.value) {
      user.value = null
      return null
    }

    if (token.value === 'local-demo-token') {
      user.value = createLocalUser('demo@nexa.com')
      return user.value
    }

    setToken(null)
    user.value = null
    return null
  }

  async function login(email: string, password: string, remember = true) {
    const localUser = createLocalUser(email)
    user.value = localUser
    setToken('local-demo-token', remember)
    return true
  }

  function logout() {
    user.value = null
    setToken(null)
  }

  return {
    token,
    user,
    isAuthenticated,
    role,
    canManageProducts,
    login,
    logout,
    fetchMe
  }
})

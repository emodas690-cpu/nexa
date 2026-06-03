<template>
  <div class="app-layout min-h-screen grid lg:grid-cols-[18rem_1fr]">
    <aside class="sidebar p-6">
      <div class="sidebar-brand mb-8">
        <div class="brand-mark">NEXA</div>
        <p class="brand-text">Panel administrativo</p>
      </div>

      <nav class="sidebar-nav space-y-3">
        <RouterLink v-for="item in filteredMenu" :key="item.name" :to="item.to" class="nav-link" active-class="active">
          <component :is="item.icon" class="nav-icon" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer mt-auto pt-6 border-t border-white/10 text-slate-400 text-sm">
        Versión demo de NEXA
      </div>
    </aside>

    <div class="layout-main p-6">
      <header class="layout-header glass-panel mb-6 flex flex-col gap-4 p-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p class="text-xs uppercase tracking-[0.35em] text-slate-500">Bienvenido</p>
          <h1 class="mt-3 text-3xl font-extrabold text-white">{{ pageTitle }}</h1>
          <p v-if="authStore.user" class="mt-2 text-slate-300">{{ authStore.user.business.name }} · {{ authStore.user.email }}</p>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <button class="action-button" type="button" aria-label="Notificaciones">
            <Bell class="h-5 w-5 text-[#60a5fa]" />
            Notificaciones
          </button>
          <button class="profile-button" type="button" @click="handleLogout">
            <span class="profile-avatar">NA</span>
            <span>Salir</span>
            <LogOut class="h-4 w-4 text-[#60a5fa]" />
          </button>
        </div>
      </header>

      <main class="layout-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '../../stores/auth.ts'
import { Bell, LogOut, Home, Box, Layers, Archive, Cpu, BookOpen, MessageCircle, BarChart3, Settings2, Sparkles } from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const pageTitle = computed(() => route.meta.title ?? 'Dashboard')

function handleLogout() {
  authStore.logout()
  router.push({ name: 'Login' })
}

const menu = [
  { name: 'Dashboard', label: 'Dashboard', to: '/dashboard', icon: Home, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Products', label: 'Productos', to: '/dashboard/products', icon: Box, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Categories', label: 'Categorías', to: '/dashboard/categories', icon: Layers, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'StockMovements', label: 'Movimientos', to: '/dashboard/movements', icon: Archive, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'AIAgent', label: 'Agente IA', to: '/dashboard/ai-agent', icon: Cpu, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'KnowledgeBase', label: 'Base conocimiento', to: '/dashboard/knowledge', icon: BookOpen, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Conversations', label: 'Conversaciones', to: '/dashboard/conversations', icon: MessageCircle, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Widget', label: 'Widget', to: '/dashboard/widget', icon: Sparkles, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Analytics', label: 'Estadísticas', to: '/dashboard/analytics', icon: BarChart3, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] },
  { name: 'Settings', label: 'Configuración', to: '/dashboard/settings', icon: Settings2, roles: ['Owner', 'Admin', 'Agent', 'Viewer'] }
]

const filteredMenu = computed(() => menu.filter((item) => item.roles.includes(authStore.role)))
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  gap: 1.5rem;
}

.sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  min-height: 100vh;
  background: rgba(15, 23, 42, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(18px);
}

.sidebar-brand {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.brand-mark {
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #ffffff;
}

.brand-text {
  margin: 0;
  color: #94a3b8;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.95rem 1rem;
  border-radius: 1.25rem;
  color: #cbd5e1;
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: background 0.2s ease, color 0.2s ease;
}

.nav-link:hover,
.nav-link.active {
  background: rgba(79, 70, 229, 0.25);
  color: #ffffff;
}

.nav-icon {
  width: 1.3rem;
  height: 1.3rem;
  color: #60a5fa;
}

.sidebar-footer {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.layout-main {
  display: flex;
  flex-direction: column;
}

.layout-header {
  width: 100%;
}

.action-button,
.profile-button {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.9rem 1.2rem;
  border-radius: 1rem;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(15, 23, 42, 0.7);
  color: #e2e8f0;
  font-weight: 600;
  transition: background 0.2s ease;
}

.action-button:hover,
.profile-button:hover {
  background: rgba(79, 70, 229, 0.24);
}

.profile-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 9999px;
  background: rgba(79, 70, 229, 0.25);
  color: #ffffff;
  font-size: 0.85rem;
}

.layout-content {
  min-height: calc(100vh - 7.5rem);
}

@media (max-width: 950px) {
  .app-layout {
    grid-template-columns: 1fr;
  }

  .sidebar {
    flex-direction: row;
    flex-wrap: wrap;
    padding: 1rem;
  }

  .layout-header {
    margin-top: 1rem;
  }
}
</style>

<template>
  <div :class="['app-layout min-h-screen grid', { 'sidebar-collapsed': isCollapsed }]" >
    <aside class="sidebar glass-card">
      <div class="sidebar-brand mb-8">
        <div class="brand-mark">NEXA</div>
        <p class="brand-text">Panel administrativo</p>
      </div>

      <nav class="sidebar-nav">
        <RouterLink v-for="item in filteredMenu" :key="item.name" :to="item.to" class="nav-link" active-class="active" :title="isCollapsed ? item.label : ''">
          <component :is="item.icon" class="nav-icon" />
          <span class="nav-label">{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="sidebar-footer mt-auto pt-6 border-t border-white/10 text-slate-400 text-sm">
        Versión demo de NEXA
      </div>
    </aside>

    <div class="layout-main">
      <header class="layout-header glass-panel mb-6 p-4 lg:p-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between glass-card">
        <div class="flex items-center gap-4">
          <button @click="toggleSidebar" :aria-pressed="isCollapsed" class="hamburger-button glass-button" type="button" aria-label="Toggle sidebar">
            <Menu class="w-5 h-5" />
          </button>
          <div>
            <p class="text-xs uppercase tracking-[0.35em] text-slate-500">Bienvenido</p>
            <h1 class="mt-3 text-3xl font-extrabold text-white">{{ pageTitle }}</h1>
            <p v-if="authStore.user" class="mt-2 text-slate-300">{{ authStore.user.business.name }} · {{ authStore.user.email }}</p>
          </div>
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
import { ref, watch, onMounted } from 'vue'
import { Menu } from 'lucide-vue-next'

const isCollapsed = ref(false)

onMounted(() => {
  try {
    const stored = localStorage.getItem('nexa.sidebarCollapsed')
    isCollapsed.value = stored === 'true'
  } catch (e) {
    // ignore
  }
})

function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value
}

watch(isCollapsed, (val) => {
  try { localStorage.setItem('nexa.sidebarCollapsed', val ? 'true' : 'false') } catch (e) {}
})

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
  --sidebar-width: 260px;
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-height: 100vh;
  background: linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
  background-color: rgba(11,14,26,0.62);
  border: 1px solid rgba(255, 255, 255, 0.06);
  -webkit-backdrop-filter: blur(20px);
  backdrop-filter: blur(20px);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.02), 0 8px 30px rgba(2,6,23,0.6);
  transition: width 220ms ease, padding 220ms ease;
}

.sidebar-brand {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem 1.25rem;
}

.brand-mark {
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.22em;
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
  gap: 0.65rem;
  padding: 0.5rem 0.5rem 1rem 0.5rem;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem 0.9rem;
  border-radius: 1.25rem;
  color: #cbd5e1;
  background: rgba(15, 23, 42, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: background 0.18s ease, color 0.18s ease, justify-content 180ms ease;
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

/* collapsed state */
.sidebar-collapsed {
  --sidebar-width: 70px;
}

.sidebar-collapsed .sidebar {
  width: var(--sidebar-width);
  min-width: var(--sidebar-width);
  padding: 0.75rem 0.4rem;
}

.sidebar-collapsed .brand-text,
.sidebar-collapsed .nav-label {
  display: none;
  opacity: 0;
}

.sidebar-collapsed .nav-link {
  justify-content: center;
  padding-left: 0.6rem;
  padding-right: 0.6rem;
}

.hamburger-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.6rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(255,255,255,0.06);
  background: rgba(255,255,255,0.03);
  color: #e6eefc;
}

.glass-button {
  transition: transform 0.12s ease, background 0.12s ease;
}

.hamburger-button:hover { transform: translateY(-1px) }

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

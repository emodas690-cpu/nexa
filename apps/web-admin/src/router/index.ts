import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth.ts'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import ProductsView from '../views/ProductsView.vue'
import CategoriesView from '../views/CategoriesView.vue'
import StockMovementsView from '../views/StockMovementsView.vue'
import AIAgentView from '../views/AIAgentView.vue'
import KnowledgeBaseView from '../views/KnowledgeBaseView.vue'
import ConversationsView from '../views/ConversationsView.vue'
import AnalyticsView from '../views/AnalyticsView.vue'
import SettingsView from '../views/SettingsView.vue'
import WidgetInstallationView from '../modules/widget/WidgetInstallationView.vue'
import AppLayout from '../components/layout/AppLayout.vue'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginView
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterView
  },
  {
    path: '/dashboard',
    component: AppLayout,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: DashboardView,
        meta: { title: 'Dashboard' }
      },
      {
        path: 'products',
        name: 'Products',
        component: ProductsView,
        meta: { title: 'Productos' }
      },
      {
        path: 'categories',
        name: 'Categories',
        component: CategoriesView,
        meta: { title: 'Categorías' }
      },
      {
        path: 'movements',
        name: 'StockMovements',
        component: StockMovementsView,
        meta: { title: 'Movimientos' }
      },
      {
        path: 'ai-agent',
        name: 'AIAgent',
        component: AIAgentView,
        meta: { title: 'Agente IA' }
      },
      {
        path: 'knowledge',
        name: 'KnowledgeBase',
        component: KnowledgeBaseView,
        meta: { title: 'Base conocimiento' }
      },
      {
        path: 'conversations',
        name: 'Conversations',
        component: ConversationsView,
        meta: { title: 'Conversaciones' }
      },
      {
        path: 'widget',
        name: 'Widget',
        component: WidgetInstallationView,
        meta: { title: 'Widget' }
      },
      {
        path: 'analytics',
        name: 'Analytics',
        component: AnalyticsView,
        meta: { title: 'Estadísticas' }
      },
      {
        path: 'settings',
        name: 'Settings',
        component: SettingsView,
        meta: { title: 'Configuración' }
      }
    ]
  },
  {
    path: '/:catchAll(.*)*',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Login' }
  }

  if (to.name === 'Login' && authStore.isAuthenticated) {
    return { name: 'Dashboard' }
  }

  return true
})

export default router

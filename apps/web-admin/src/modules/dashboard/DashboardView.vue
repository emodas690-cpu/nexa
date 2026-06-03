<template>
  <div class="dashboard-shell">
    <section class="dashboard-hero">
      <div>
        <p class="eyebrow">Resumen general</p>
        <h2 class="headline">Tu panel de control</h2>
        <p class="subtext">Controla inventario, ventas y rendimiento en una sola vista compacta.</p>
      </div>
      <button class="cta-button" type="button">Nuevo informe</button>
    </section>

    <section class="metrics-grid" aria-label="Indicadores clave">
      <article class="metric-card">
        <p class="metric-label">Conversaciones totales</p>
        <p class="metric-value">{{ metrics.totalConversations }}</p>
        <p class="metric-footnote text-slate-500">Interacciones guardadas del widget</p>
      </article>

      <article class="metric-card">
        <p class="metric-label">Conversaciones abiertas</p>
        <p class="metric-value">{{ metrics.openConversations }}</p>
        <p class="metric-footnote text-slate-500">Sesiones activas sin cerrar</p>
      </article>

      <article class="metric-card">
        <p class="metric-label">Preguntas últimas 7 días</p>
        <p class="metric-value">{{ metrics.recentVisitorQuestions }}</p>
        <p class="metric-footnote text-emerald-600">Consultas de clientes recientes</p>
      </article>

      <article class="metric-card">
        <p class="metric-label">Mensajes por conversación</p>
        <p class="metric-value">{{ metrics.averageMessagesPerConversation }}</p>
        <p class="metric-footnote text-slate-500">Promedio de mensajes por sesión</p>
      </article>
    </section>

    <section class="activity-grid">
      <article class="activity-card">
        <div class="card-header">
          <div>
            <p class="card-title">Productos más mencionados</p>
            <p class="card-description">Tendencias de producto agrupadas desde conversaciones reales.</p>
          </div>
          <span class="badge">Top {{ topProducts.length }}</span>
        </div>

        <ul class="mini-list">
          <li v-if="topProducts.length === 0" class="empty-item">Sin menciones de producto aún.</li>
          <li v-for="product in topProducts" :key="product.id">
            <div>
              <p class="item-name">{{ product.name }}</p>
              <p class="item-caption">Menciones: {{ product.mentions }}</p>
            </div>
            <p class="item-value">Últ.: {{ product.lastMentionedAt }}</p>
          </li>
        </ul>
      </article>

      <article class="activity-card soft-card">
        <div class="card-header">
          <div>
            <p class="card-title">Preguntas recientes</p>
            <p class="card-description">Las consultas de visitantes extraídas de las conversaciones.</p>
          </div>
          <span class="badge bg-slate-100 text-slate-700">{{ recentQuestions.length }}</span>
        </div>

        <ul class="mini-list">
          <li v-if="recentQuestions.length === 0" class="empty-item">Aún no hay preguntas de visitante.</li>
          <li v-for="question in recentQuestions" :key="question.id">
            <div>
              <p class="item-name">{{ question.text }}</p>
              <p class="item-caption">Estado: {{ question.status }}</p>
            </div>
          </li>
        </ul>
      </article>

      <article class="activity-card soft-card">
        <div class="card-header">
          <div>
            <p class="card-title">Actividad reciente</p>
            <p class="card-description">Perspectiva rápida de tus conversaciones más recientes.</p>
          </div>
        </div>

        <ul class="todo-list">
          <li v-for="task in tasks" :key="task.id">
            <span>{{ task.name }}</span>
            <span class="task-status">{{ task.status }}</span>
          </li>
        </ul>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useAuthStore } from '../../stores/auth'

const API_BASE_URL = 'http://localhost:4001'
const authStore = useAuthStore()

const metrics = reactive({
  totalConversations: 0,
  openConversations: 0,
  recentVisitorQuestions: 0,
  averageMessagesPerConversation: 0
})

const topProducts = ref<Array<{ id: number; name: string; mentions: number; lastMentionedAt: string }>>([])
const recentQuestions = ref<Array<{ id: number; text: string; status: string }>>([])
const tasks = ref([
  { id: 1, name: 'Revisar stock bajo', status: 'Urgente' },
  { id: 2, name: 'Ajustar precios', status: 'Pendiente' },
  { id: 3, name: 'Responder consultas', status: 'En progreso' }
])

async function fetchDashboardMetrics() {
  if (!authStore.token) return

  try {
    const [dashboardRes, productsRes, questionsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/api/analytics/dashboard`, {
        headers: { Authorization: `Bearer ${authStore.token}` }
      }),
      fetch(`${API_BASE_URL}/api/analytics/products`, {
        headers: { Authorization: `Bearer ${authStore.token}` }
      }),
      fetch(`${API_BASE_URL}/api/analytics/questions`, {
        headers: { Authorization: `Bearer ${authStore.token}` }
      })
    ])

    if (dashboardRes.ok) {
      const data = await dashboardRes.json()
      metrics.totalConversations = data.totalConversations
      metrics.openConversations = data.openConversations
      metrics.recentVisitorQuestions = data.recentVisitorQuestions
      metrics.averageMessagesPerConversation = data.averageMessagesPerConversation
    }

    if (productsRes.ok) {
      const data = await productsRes.json()
      topProducts.value = data.topProducts.map((product: any) => ({
        id: product.id,
        name: product.name,
        mentions: product.mentions,
        lastMentionedAt: new Date(product.lastMentionedAt).toLocaleDateString('es-CL', {
          day: '2-digit',
          month: 'short',
          year: 'numeric'
        })
      }))
    }

    if (questionsRes.ok) {
      const data = await questionsRes.json()
      recentQuestions.value = data.questions.slice(0, 4).map((item: any) => ({
        text: item.text,
        status: item.status
      }))
    }
  } catch (err) {
    console.error('[Dashboard] Failed to fetch analytics', err)
  }
}

onMounted(fetchDashboardMetrics)
</script>

<style scoped>
.dashboard-shell {
  display: grid;
  gap: 1.5rem;
}

.dashboard-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.5rem 1.75rem;
  border-radius: 1.25rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 2px 14px rgba(15, 23, 42, 0.05);
}

.eyebrow {
  margin: 0 0 0.35rem;
  color: #475569;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

.headline {
  margin: 0;
  font-size: 1.9rem;
  font-weight: 700;
  color: #0f172a;
}

.subtext {
  margin: 0.75rem 0 0;
  color: #64748b;
  max-width: 42rem;
}

.cta-button {
  border-radius: 9999px;
  padding: 0.9rem 1.35rem;
  background: #4338ca;
  color: #ffffff;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.cta-button:hover {
  background: #3730a3;
  transform: translateY(-1px);
}

.metrics-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(1, minmax(0, 1fr));
}

@media (min-width: 768px) {
  .metrics-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.metric-card {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.metric-label {
  margin: 0 0 0.75rem;
  color: #64748b;
  font-size: 0.9rem;
}

.metric-value {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #0f172a;
}

.metric-footnote {
  margin: 0.85rem 0 0;
  font-size: 0.92rem;
}

.activity-grid {
  display: grid;
  gap: 1rem;
}

@media (min-width: 768px) {
  .activity-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.activity-card {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
}

.soft-card {
  background: #f8fafc;
}

.card-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.card-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.card-description {
  margin: 0.35rem 0 0;
  color: #64748b;
  font-size: 0.92rem;
}

.badge {
  padding: 0.5rem 0.85rem;
  border-radius: 9999px;
  font-size: 0.82rem;
  font-weight: 700;
  background: #eef2ff;
  color: #3730a3;
}

.progress-block {
  display: grid;
  gap: 0.85rem;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  color: #64748b;
  font-size: 0.92rem;
}

.progress-bar {
  height: 0.75rem;
  background: #e2e8f0;
  border-radius: 9999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #4f46e5;
  border-radius: 9999px;
}

.detail-list,
.mini-list,
.todo-list {
  display: grid;
  gap: 0.85rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.detail-list li,
.mini-list li,
.todo-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.95rem 1rem;
  border-radius: 1rem;
  background: #f8fafc;
  font-size: 0.93rem;
}

.item-name {
  margin: 0;
  font-weight: 600;
  color: #0f172a;
}

.item-caption {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.83rem;
}

.item-value {
  font-weight: 700;
  color: #0f172a;
}

.task-status {
  color: #475569;
  font-size: 0.9rem;
  font-weight: 600;
}
</style>
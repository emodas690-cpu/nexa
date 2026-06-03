<template>
  <div class="px-6 py-6">
    <div class="mb-6">
      <p class="text-sm text-gray-400">Estadísticas</p>
      <h1 class="text-2xl font-semibold text-white">Rendimiento del asistente</h1>
      <p class="text-sm text-gray-300 mt-1">Revisa conversaciones reales, preguntas frecuentes y menciones de producto obtenidas desde el widget.</p>
    </div>

    <section class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800 text-white">
        <p class="text-sm text-gray-400">Conversaciones totales</p>
        <p class="text-2xl font-bold mt-2">{{ metrics.totalConversations }}</p>
        <p class="text-sm text-gray-400 mt-1">Registros guardados de interacciones</p>
      </article>

      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800 text-white">
        <p class="text-sm text-gray-400">Conversaciones abiertas</p>
        <p class="text-2xl font-bold mt-2">{{ metrics.openConversations }}</p>
        <p class="text-sm text-gray-400 mt-1">Interacciones activas sin cerrar</p>
      </article>

      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800 text-white">
        <p class="text-sm text-gray-400">Preguntas últimas 7 días</p>
        <p class="text-2xl font-bold mt-2">{{ metrics.recentVisitorQuestions }}</p>
        <p class="text-sm text-gray-400 mt-1">Mensajes de visitantes analizados</p>
      </article>

      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800 text-white">
        <p class="text-sm text-gray-400">Mensajes por conversación</p>
        <p class="text-2xl font-bold mt-2">{{ metrics.averageMessagesPerConversation }}</p>
        <p class="text-sm text-gray-400 mt-1">Promedio de mensajes por sesión</p>
      </article>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800">
        <div class="mb-3">
          <p class="text-white font-semibold">Productos más mencionados</p>
          <p class="text-sm text-gray-400">Los productos más buscados por los visitantes en el chat.</p>
        </div>
        <div class="h-60">
          <canvas ref="barCanvas" aria-label="Gráfico de barras de productos mencionados"></canvas>
        </div>
      </article>

      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800">
        <div class="mb-3">
          <p class="text-white font-semibold">Distribución de preguntas</p>
          <p class="text-sm text-gray-400">Estado de las preguntas más recientes por conversación.</p>
        </div>
        <div class="h-60">
          <canvas ref="pieCanvas" aria-label="Gráfico de pastel de preguntas por estado"></canvas>
        </div>
      </article>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800">
        <div class="mb-3">
          <p class="text-white font-semibold">Preguntas recientes</p>
          <p class="text-sm text-gray-400">Últimos mensajes de los visitantes registrados por el widget.</p>
        </div>

        <div>
          <div v-if="questions.length === 0" class="text-gray-400 p-4 rounded bg-gray-800">No hay preguntas guardadas todavía.</div>
          <ul v-else class="space-y-2">
            <li v-for="question in questions" :key="question.id" class="p-3 rounded bg-gray-800">
              <p class="text-white font-medium">{{ question.text }}</p>
              <p class="text-sm text-gray-400">Conversación {{ question.conversationId }} · {{ question.status }} · {{ formatDate(question.createdAt) }}</p>
            </li>
          </ul>
        </div>
      </article>

      <article class="p-4 rounded-lg bg-gray-900 border border-gray-800">
        <div class="mb-3">
          <p class="text-white font-semibold">Productos más mencionados</p>
          <p class="text-sm text-gray-400">Productos que aparecen con mayor frecuencia en las consultas de los visitantes.</p>
        </div>

        <div>
          <div v-if="topProducts.length === 0" class="text-gray-400 p-4 rounded bg-gray-800">No hay menciones de productos registradas todavía.</div>
          <ul v-else class="space-y-2">
            <li v-for="product in topProducts" :key="product.id" class="p-3 rounded bg-gray-800">
              <p class="text-white font-medium">{{ product.name }}</p>
              <p class="text-sm text-gray-400">Menciones: {{ product.mentions }} · Última: {{ formatDate(product.lastMentionedAt) }}</p>
            </li>
          </ul>
        </div>
      </article>
    </section>
  </div>
</template>

<script setup lang="ts">
import { Chart, registerables, type ChartConfiguration } from 'chart.js'
import { onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import {
  getDashboard,
  getAnalyticsProducts,
  getAnalyticsQuestions,
  type DashboardMetrics,
  type ProductMentionMetric,
  type QuestionItem
} from '../services/analyticsService'

Chart.register(...registerables)

const barCanvas = ref<HTMLCanvasElement | null>(null)
const pieCanvas = ref<HTMLCanvasElement | null>(null)
let barChart: Chart | null = null
let pieChart: Chart | null = null

const metrics = reactive<DashboardMetrics>({
  totalConversations: 0,
  openConversations: 0,
  closedConversations: 0,
  recentVisitorQuestions: 0,
  averageMessagesPerConversation: 0
})

const questions = ref<QuestionItem[]>([])
const topProducts = ref<ProductMentionMetric[]>([])

function formatDate(value: string | Date | null) {
  if (!value) return 'Sin fecha'
  const date = typeof value === 'string' ? new Date(value) : value
  return date.toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })
}

function destroyCharts() {
  barChart?.destroy()
  barChart = null
  pieChart?.destroy()
  pieChart = null
}

function renderCharts() {
  destroyCharts()

  if (barCanvas.value && topProducts.value.length > 0) {
    const labels = topProducts.value.map((product) => product.name)
    const data = topProducts.value.map((product) => product.mentions)

    const config: ChartConfiguration<'bar', number[], string> = {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Menciones',
            data,
            backgroundColor: 'rgba(67, 56, 202, 0.85)',
            borderColor: 'rgba(167, 139, 250, 1)',
            borderWidth: 1,
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: {
            ticks: { color: '#cbd5e1' },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: { color: '#cbd5e1', stepSize: 1 },
            grid: { color: 'rgba(148, 163, 184, 0.15)' }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: true }
        }
      }
    }

    barChart = new Chart(barCanvas.value, config)
  }

  if (pieCanvas.value && questions.value.length > 0) {
    const statusCounts = questions.value.reduce((acc, question) => {
      acc[question.status] = (acc[question.status] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const labels = Object.keys(statusCounts)
    const data = Object.values(statusCounts)

    const config: ChartConfiguration<'pie', number[], string> = {
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: ['#8b5cf6', '#22c55e', '#f97316', '#38bdf8'],
            borderColor: '#0f172a',
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#cbd5e1' }
          },
          tooltip: { enabled: true }
        }
      }
    }

    pieChart = new Chart(pieCanvas.value, config)
  }
}

async function fetchAnalytics() {
  try {
    const [dashboardData, questionsData, productsData] = await Promise.all([
      getDashboard(),
      getAnalyticsQuestions(),
      getAnalyticsProducts()
    ])

    metrics.totalConversations = dashboardData.totalConversations
    metrics.openConversations = dashboardData.openConversations
    metrics.closedConversations = dashboardData.closedConversations
    metrics.recentVisitorQuestions = dashboardData.recentVisitorQuestions
    metrics.averageMessagesPerConversation = dashboardData.averageMessagesPerConversation

    questions.value = questionsData.questions
    topProducts.value = productsData.topProducts
  } catch (error) {
    console.error('Error fetching analytics data', error)
  }
}

watch([questions, topProducts], renderCharts, { immediate: true })

onMounted(() => {
  fetchAnalytics()
})

onUnmounted(destroyCharts)
</script>

<style scoped>
.analytics-shell {
  display: grid;
  gap: 1.5rem;
}

.analytics-header {
  display: grid;
  gap: 0.5rem;
}

.eyebrow {
  margin: 0;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 0.82rem;
}

h1 {
  margin: 0;
  color: #f8fafc;
  font-size: 2rem;
}

.subtitle {
  margin: 0;
  color: #cbd5e1;
  max-width: 56rem;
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

.metric-card,
.analytics-panel {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: #111827;
  border: 1px solid #1f2937;
}

.metric-label {
  margin: 0 0 0.75rem;
  color: #94a3b8;
  font-size: 0.9rem;
}

.metric-value {
  margin: 0;
  font-size: 2rem;
  font-weight: 700;
  color: #f8fafc;
}

.metric-footnote {
  margin: 0.85rem 0 0;
  font-size: 0.92rem;
  color: #94a3b8;
}

.analytics-content {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}

@media (min-width: 1024px) {
  .analytics-content {
    grid-template-columns: 2fr 1fr;
  }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-title {
  margin: 0;
  color: #f8fafc;
  font-size: 1.15rem;
  font-weight: 700;
}

.card-description {
  margin: 0.5rem 0 0;
  color: #94a3b8;
  font-size: 0.95rem;
}

.data-table {
  display: grid;
  gap: 0.75rem;
}

.table-row {
  display: grid;
  gap: 0.5rem;
  padding: 1rem;
  border-radius: 1rem;
  border: 1px solid #1f2937;
  background: #0f172a;
}

.row-text {
  margin: 0;
  color: #f8fafc;
  font-weight: 600;
}

.row-meta {
  margin: 0;
  color: #94a3b8;
  font-size: 0.9rem;
}

.empty-state {
  color: #94a3b8;
  padding: 1.5rem;
  border-radius: 1rem;
  background: #0f172a;
}
</style>

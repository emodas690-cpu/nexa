<template>
  <div class="widget-shell">
    <div class="widget-header">
      <div>
        <p class="eyebrow">Widget</p>
        <h1>Configuración del widget</h1>
        <p class="section-subtitle">Ajusta la apariencia, el texto inicial y copia el código para instalarlo en tu web.</p>
        <p class="subtitle">ID de negocio: {{ businessPublicId }}</p>
      </div>

      <div class="header-actions">
        <button class="secondary-button" type="button" @click="openWidgetPreview">Abrir prueba</button>
        <button class="primary-button" type="button" @click="copyExampleText">Copiar snippet</button>
      </div>
    </div>

    <section class="knowledge-card">
      <form class="product-form" @submit.prevent="saveConfig">
        <div class="form-row">
          <div class="form-field">
            <label for="title">Título del chat</label>
            <input id="title" type="text" v-model="form.title" />
          </div>
          <div class="form-field">
            <label for="agentName">Nombre del agente</label>
            <input id="agentName" type="text" v-model="form.agentName" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="initialMessage">Mensaje inicial</label>
            <textarea id="initialMessage" v-model="form.initialMessage" rows="3"></textarea>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="primaryColor">Color primario</label>
            <input id="primaryColor" type="color" v-model="form.primaryColor" />
          </div>
          <div class="form-field">
            <label for="position">Posición</label>
            <select id="position" v-model="form.position">
              <option value="right">Derecha</option>
              <option value="left">Izquierda</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field checkbox-field">
            <label>
              <input type="checkbox" v-model="form.showBranding" /> Mostrar branding NEXA
            </label>
          </div>
        </div>

        <div class="form-actions">
          <button class="secondary-button" type="button" @click="copyExampleText">Copiar instalación</button>
          <button class="primary-button" type="submit">Guardar configuración</button>
        </div>
      </form>

      <div class="preview-panel">
        <div class="preview-header">
          <strong>Vista previa del widget</strong>
          <span>Usando el negocio: {{ businessPublicId }}</span>
        </div>

        <div class="preview-box" :style="{ '--preview-color': form.primaryColor }">
          <div class="preview-badge">{{ form.agentName }}</div>
          <div class="preview-body">
            <div class="preview-title">{{ form.title }}</div>
            <div class="preview-message">{{ form.initialMessage }}</div>
            <button class="preview-action" type="button" @click="openWidgetPreview">Abrir widget</button>
          </div>
        </div>

        <p class="preview-note">
          Para probarlo en local, ejecuta <code>npm run dev:widget</code> y se abrirá en <code>localhost:5174</code>.
        </p>
      </div>

      <div class="form-row">
        <div class="form-field full-width">
          <label>URL de prueba local</label>
          <pre class="embed-code">{{ widgetPreviewUrl }}</pre>
        </div>
      </div>

      <div class="form-row">
        <div class="form-field full-width">
          <label>Snippet local de ejemplo</label>
          <pre class="embed-code">{{ exampleText }}</pre>
        </div>
      </div>

      <p class="copy-feedback" v-if="copied">Texto copiado al portapapeles.</p>
      <p class="save-feedback success" v-if="saved">Configuración guardada correctamente.</p>
      <p class="save-feedback error" v-if="saveError">Error al guardar la configuración: {{ saveError }}</p>
      <p class="save-feedback" v-if="!authStore.isAuthenticated">Debes iniciar sesión para editar la configuración del widget.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { API_BASE_URL } from '../../apiClient'
import { useAuthStore } from '../../stores/auth'

const widgetDevBaseUrl = 'http://localhost:5174'
const apiBaseUrl = API_BASE_URL.replace(/\/api$/, '')
const authStore = useAuthStore()

const businessPublicId = computed(() => authStore.user?.business?.publicId || 'demo-business')

const form = reactive({
  primaryColor: '#4f46e5',
  position: 'right',
  title: 'Asistente NEXA',
  agentName: 'NEXA',
  initialMessage: 'Hola, soy el asistente de NEXA. ¿En qué puedo ayudarte hoy?',
  showBranding: true
})

const copied = ref(false)
const saved = ref(false)
const saveError = ref('')

function escapeAttribute(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/\n/g, ' ')
}

const widgetPreviewUrl = computed(() => {
  const params = new URLSearchParams({
    businessId: businessPublicId.value,
    apiUrl: apiBaseUrl,
    primaryColor: form.primaryColor,
    position: form.position,
    title: form.title,
    initialMessage: form.initialMessage,
    agentName: form.agentName,
    showBranding: String(form.showBranding)
  })

  return `${widgetDevBaseUrl}/?${params.toString()}`
})

const exampleText = computed(() => {
  const scriptClose = '</scr' + 'ipt>'
  return `<!-- Widget NEXA (prueba local) -->\n<script type="module" src="${widgetDevBaseUrl}/src/main.ts" data-business-id="${escapeAttribute(businessPublicId.value)}" data-api-url="${escapeAttribute(apiBaseUrl)}" data-primary-color="${escapeAttribute(form.primaryColor)}" data-position="${escapeAttribute(form.position)}" data-title="${escapeAttribute(form.title)}" data-initial-message="${escapeAttribute(form.initialMessage)}" data-agent-name="${escapeAttribute(form.agentName)}" data-show-branding="${String(form.showBranding)}">${scriptClose}`
})

async function copyExampleText() {
  try {
    await navigator.clipboard.writeText(exampleText.value)
    copied.value = true
    setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch (error: any) {
    saveError.value = error?.message || 'No se pudo copiar el snippet del widget.'
  }
}

function openWidgetPreview() {
  saveError.value = ''
  const previewWindow = window.open(widgetPreviewUrl.value, '_blank', 'noopener,noreferrer')
  if (!previewWindow) {
    saveError.value = 'No se pudo abrir la vista de prueba del widget.'
  }
}

function getAuthHeaders() {
  return authStore.token
    ? {
        Authorization: `Bearer ${authStore.token}`,
        'Content-Type': 'application/json'
      }
    : {
        'Content-Type': 'application/json'
      }
}

async function loadConfig() {
  saveError.value = ''

  try {
    const response = await fetch(`${apiBaseUrl}/api/widget/config`, {
      headers: getAuthHeaders()
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    form.primaryColor = data.primaryColor ?? form.primaryColor
    form.position = data.position ?? form.position
    form.title = data.title ?? form.title
    form.agentName = data.agentName ?? form.agentName
    form.initialMessage = data.initialMessage ?? form.initialMessage
    form.showBranding = data.showBranding ?? form.showBranding
  } catch (error) {
    console.warn('No se pudo cargar la configuración del widget:', error)
    saveError.value = 'No se pudo cargar la configuración del widget. Verifica que estés autenticado.'
  }
}

async function saveConfig() {
  saved.value = false
  saveError.value = ''

  try {
    const response = await fetch(`${apiBaseUrl}/api/widget/config`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        primaryColor: form.primaryColor,
        position: form.position,
        title: form.title,
        agentName: form.agentName,
        initialMessage: form.initialMessage,
        showBranding: form.showBranding
      })
    })

    if (!response.ok) {
      const body = await response.text()
      throw new Error(`HTTP ${response.status} ${body}`)
    }

    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 2000)
  } catch (error: any) {
    saveError.value = error.message || 'Error desconocido'
  }
}

onMounted(loadConfig)
</script>

<style scoped>
.widget-shell {
  display: grid;
  gap: 1.5rem;
}

.widget-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.subtitle {
  margin: 0.6rem 0 0;
  color: #94a3b8;
}

.header-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.preview-panel {
  margin-top: 1rem;
  padding: 1.25rem;
  border-radius: 1rem;
  background: #111827;
  border: 1px solid rgba(148, 163, 184, 0.15);
}

.preview-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
  color: #e2e8f0;
  font-size: 0.95rem;
}

.preview-box {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  padding: 1rem;
  border-radius: 1rem;
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.08);
  color: #e2e8f0;
}

.preview-badge {
  min-width: 4rem;
  padding: 0.75rem 1rem;
  border-radius: 9999px;
  background: var(--preview-color);
  color: white;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-body {
  display: grid;
  gap: 0.75rem;
}

.preview-title {
  font-size: 1rem;
  font-weight: 700;
}

.preview-message {
  color: #94a3b8;
  line-height: 1.5;
}

.preview-action {
  width: fit-content;
  padding: 0.75rem 1rem;
  border: none;
  border-radius: 9999px;
  background: var(--preview-color);
  color: white;
  cursor: pointer;
}

.preview-note {
  margin: 1rem 0 0;
  color: #cbd5e1;
  line-height: 1.5;
}

.embed-code {
  margin: 0;
  padding: 1rem;
  border-radius: 0.85rem;
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.14);
  color: #cbd5e1;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.9rem;
  line-height: 1.55;
}

.copy-feedback,
.save-feedback {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
}

.copy-feedback {
  background: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
}

.save-feedback.success {
  background: rgba(34, 197, 94, 0.15);
  color: #a7f3d0;
}

.save-feedback.error {
  background: rgba(239, 68, 68, 0.15);
  color: #fca5a5;
}

@media (max-width: 720px) {
  .widget-header,
  .preview-header,
  .preview-box {
    grid-template-columns: 1fr;
  }

  .widget-header,
  .preview-header {
    display: grid;
  }

  .header-actions {
    justify-content: stretch;
  }
}
</style>

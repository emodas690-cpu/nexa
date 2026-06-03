<template>
  <div class="ai-agent-shell">
    <div class="ai-agent-header">
      <div>
        <p class="eyebrow">Agente IA</p>
        <h1>Configuración del agente</h1>
        <p class="section-subtitle">Define el comportamiento y permisos del asistente virtual de tu negocio.</p>
      </div>
      <button class="primary-button" type="button" @click="saveAgent">Guardar configuración</button>
    </div>

    <section class="ai-agent-card">
      <form class="product-form" @submit.prevent="saveAgent">
        <div class="form-row">
          <div class="form-field full-width">
            <label for="agentName">Nombre del agente</label>
            <input id="agentName" v-model="form.name" type="text" placeholder="Nombre del agente" required />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="agentTone">Tono</label>
            <input id="agentTone" v-model="form.tone" type="text" placeholder="Profesional, amable, cercano" required />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="mainPrompt">Prompt principal</label>
            <textarea id="mainPrompt" v-model="form.mainPrompt" rows="5" placeholder="Describe el prompt base del agente" required></textarea>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="welcomeMessage">Mensaje de bienvenida</label>
            <textarea id="welcomeMessage" v-model="form.welcomeMessage" rows="3" placeholder="Mensaje inicial para cada chat"></textarea>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="fallbackMessage">Mensaje de fallback</label>
            <textarea id="fallbackMessage" v-model="form.fallbackMessage" rows="3" placeholder="Mensaje cuando no puede responder"></textarea>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="aiProvider">Proveedor IA</label>
            <select id="aiProvider" v-model="form.provider">
              <option value="gemini">Google Gemini</option>
              <option value="openai">OpenAI</option>
            </select>
            <span class="field-hint">La API key se toma desde el archivo `backend/.env` del proveedor elegido.</span>
          </div>
          <div class="form-field">
            <label for="aiModel">Modelo IA</label>
            <select id="aiModel" v-model="form.model">
              <option v-for="modelOption in modelOptions" :key="modelOption" :value="modelOption">
                {{ modelOption }}
              </option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <p class="provider-note">
              El widget usará este proveedor y este modelo al responder a tus clientes.
            </p>
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="temperature">Temperatura</label>
            <input id="temperature" v-model.number="form.temperature" type="number" min="0" max="2" step="0.1" />
          </div>
          <div class="form-field">
            <label for="agentNamePreview">Vista rápida</label>
            <input id="agentNamePreview" :value="`${form.provider} · ${form.model}`" type="text" disabled />
          </div>
        </div>

        <div class="form-row toggle-grid">
          <label class="toggle-label">
            <input type="checkbox" v-model="form.canAccessInventory" />
            Permitir consultar inventario
          </label>
          <label class="toggle-label">
            <input type="checkbox" v-model="form.canAccessPrices" />
            Permitir consultar precios
          </label>
        </div>

        <div class="form-row toggle-grid">
          <label class="toggle-label">
            <input type="checkbox" v-model="form.canRecommendProducts" />
            Permitir recomendar productos
          </label>
        </div>

        <div class="form-actions">
          <button class="primary-button" type="submit">Guardar configuración</button>
        </div>

        <p class="save-feedback success" v-if="saved">Configuración guardada correctamente.</p>
        <p class="save-feedback error" v-if="saveError">Error: {{ saveError }}</p>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { getAIAgentConfig, updateAIAgentConfig, type AIAgentConfig, type AIProvider } from '../services/aiAgentService'

const saved = ref(false)
const saveError = ref('')

const PROVIDER_MODELS: Record<AIProvider, string[]> = {
  gemini: ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.5-pro', 'gemini-flash-latest'],
  openai: ['gpt-4o-mini', 'gpt-4o', 'gpt-3.5-turbo']
}

const form = reactive<AIAgentConfig>({
  provider: 'gemini',
  name: 'NEXA Bot',
  tone: 'Profesional y amable',
  mainPrompt: 'Eres un asistente virtual profesional del negocio NEXA. Tu función es responder a clientes desde el chat web de forma clara, amable y útil.',
  welcomeMessage: 'Hola, ¿en qué puedo ayudarte hoy?',
  fallbackMessage: 'Lo siento, no tengo suficiente información para responder esa pregunta.',
  model: 'gemini-2.5-flash',
  temperature: 0.7,
  canAccessInventory: true,
  canAccessPrices: true,
  canRecommendProducts: true
})

const modelOptions = computed(() => PROVIDER_MODELS[form.provider] || PROVIDER_MODELS.gemini)

watch(
  () => form.provider,
  (provider) => {
    const availableModels = PROVIDER_MODELS[provider]
    if (!availableModels.includes(form.model)) {
      form.model = availableModels[0]
    }
  }
)

async function loadAgentConfig() {
  saveError.value = ''

  try {
    const config = await getAIAgentConfig()
    form.provider = config.provider
    form.name = config.name
    form.tone = config.tone
    form.mainPrompt = config.mainPrompt
    form.welcomeMessage = config.welcomeMessage ?? ''
    form.fallbackMessage = config.fallbackMessage ?? ''
    form.model = config.model
    form.temperature = config.temperature
    form.canAccessInventory = config.canAccessInventory
    form.canAccessPrices = config.canAccessPrices
    form.canRecommendProducts = config.canRecommendProducts
  } catch (error: any) {
    saveError.value = error?.message || 'No se pudo cargar la configuración del agente.'
  }
}

async function saveAgent() {
  saveError.value = ''
  saved.value = false

  try {
    await updateAIAgentConfig({
      provider: form.provider,
      name: form.name,
      tone: form.tone,
      mainPrompt: form.mainPrompt,
      welcomeMessage: form.welcomeMessage,
      fallbackMessage: form.fallbackMessage,
      model: form.model,
      temperature: form.temperature,
      canAccessInventory: form.canAccessInventory,
      canAccessPrices: form.canAccessPrices,
      canRecommendProducts: form.canRecommendProducts
    })
    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 2500)
  } catch (error: any) {
    saveError.value = error?.message || 'No se pudo guardar la configuración del agente.'
  }
}

onMounted(loadAgentConfig)
</script>

<style scoped>
.ai-agent-shell {
  display: grid;
  gap: 1.5rem;
}

.ai-agent-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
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

.section-subtitle {
  margin: 0.5rem 0 0;
  color: #cbd5e1;
}

.ai-agent-card {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: #111827;
  border: 1px solid #1f2937;
}

.product-form {
  display: grid;
  gap: 1.25rem;
}

.form-row {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr 1fr;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field {
  display: grid;
  gap: 0.5rem;
}

.form-field label {
  color: #e2e8f0;
  font-size: 0.95rem;
  font-weight: 600;
}

.form-field input,
.form-field select,
.form-field textarea {
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid #1f2937;
  background: #0f172a;
  color: #f8fafc;
  font-size: 0.95rem;
}

.form-field input::placeholder,
.form-field textarea::placeholder {
  color: #64748b;
}

.form-field input:disabled {
  opacity: 0.75;
  cursor: not-allowed;
}

.field-hint {
  color: #94a3b8;
  font-size: 0.82rem;
  line-height: 1.4;
}

.provider-note {
  margin: 0;
  padding: 0.9rem 1rem;
  border-radius: 0.85rem;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid rgba(96, 165, 250, 0.25);
  color: #bfdbfe;
}

.toggle-grid {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.toggle-row {
  grid-template-columns: 1fr;
}

.toggle-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #e2e8f0;
  font-size: 0.95rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

.primary-button {
  padding: 0.9rem 1.35rem;
  border-radius: 9999px;
  background: #4338ca;
  color: #ffffff;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.primary-button:hover {
  background: #3730a3;
}

.save-feedback {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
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
  .ai-agent-header,
  .form-row,
  .toggle-grid {
    grid-template-columns: 1fr;
  }

  .ai-agent-header {
    align-items: stretch;
  }

  .form-actions {
    justify-content: stretch;
  }

  .primary-button {
    width: 100%;
  }
}
</style>

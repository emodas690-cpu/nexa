import './styles.css'
import { ChatWidget, type WidgetOptions } from './ChatWidget'

function parseBoolean(value: string | undefined, fallback = true) {
  if (value === undefined || value === null) {
    return fallback
  }
  return value === 'true' || value === '1'
}

function getCurrentScript(): HTMLScriptElement | null {
  if (document.currentScript instanceof HTMLScriptElement) {
    return document.currentScript
  }

  const scripts = Array.from(document.querySelectorAll('script')) as HTMLScriptElement[]
  const matchingScript = scripts.find((script) => {
    const src = script.getAttribute('src') || ''
    return src.includes('/src/main.ts') || src.includes('widget.js')
  })

  return matchingScript || scripts[scripts.length - 1] || null
}

function getQueryOverrides() {
  const params = new URLSearchParams(window.location.search)
  return {
    businessId: params.get('businessId') || undefined,
    apiUrl: params.get('apiUrl') || undefined,
    primaryColor: params.get('primaryColor') || undefined,
    position: params.get('position') || undefined,
    initialMessage: params.get('initialMessage') || undefined,
    title: params.get('title') || undefined,
    agentName: params.get('agentName') || undefined,
    showBranding: params.get('showBranding') || undefined
  }
}

function createOptions(script: HTMLScriptElement): WidgetOptions {
  const dataset = script.dataset
  const query = getQueryOverrides()
  return {
    businessId: query.businessId || dataset.businessId || '',
    apiUrl: query.apiUrl || dataset.apiUrl || 'http://localhost:4001',
    primaryColor: query.primaryColor || dataset.primaryColor || '#4F46E5',
    position: query.position === 'left' || dataset.position === 'left' ? 'left' : 'right',
    initialMessage: query.initialMessage || dataset.initialMessage || 'Hola, ¿en qué puedo ayudarte?',
    title: query.title || dataset.title || 'Asistente NEXA',
    agentName: query.agentName || dataset.agentName || 'NEXA',
    showBranding: parseBoolean(query.showBranding || dataset.showBranding, true)
  }
}

async function bootstrap() {
  const script = getCurrentScript()
  if (!script) {
    console.warn('[NEXA Widget] No se pudo detectar la etiqueta <script> actual.')
    return
  }

  const options = createOptions(script)
  console.log('[NEXA Widget] options.businessId =', options.businessId)
  if (!options.businessId) {
    console.warn('[NEXA Widget] businessId undefined, se usará demo-business como fallback en el payload.')
  }

  const widget = new ChatWidget(options)
  await widget.init()
}

bootstrap()

;(window as any).NexaWidget = {
  ChatWidget
}

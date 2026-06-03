import dotenv from 'dotenv'
import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AIAgentConfig, AIProvider } from './aiAgent.service'

dotenv.config()

const USE_MOCK_AI = process.env.USE_MOCK_AI === 'true'
const DEMO_RESPONSE = 'Actualmente el asistente está en modo demostración. Por favor contacta al administrador para más información.'

const DEFAULT_MODEL_BY_PROVIDER: Record<AIProvider, string> = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini'
}

const geminiApiKey = process.env.GEMINI_API_KEY?.trim()
// `ya29.` is a Google OAuth2 access token, which is NOT a valid Gemini API key.
// Note: keys issued by Google AI Studio may start with `AIza` (legacy) or `AQ.` (newer); both are valid.
const geminiApiKeyLooksLikeBearer = geminiApiKey?.startsWith('ya29.') || false
const openaiApiKey = process.env.OPENAI_API_KEY?.trim()

interface GenerateParams {
  message: string
  businessContext?: string
  knowledgeChunks?: string[]
  products?: Array<{ id: number; name: string; sku?: string }>
  agentConfig?: Partial<AIAgentConfig> | null
}

function getFallbackReply(agentConfig?: Partial<AIAgentConfig> | null) {
  return agentConfig?.fallbackMessage?.trim() || DEMO_RESPONSE
}

function inferProvider(agentConfig?: Partial<AIAgentConfig> | null): AIProvider {
  if (agentConfig?.provider === 'gemini' || agentConfig?.provider === 'openai') {
    return agentConfig.provider
  }

  const model = agentConfig?.model?.trim().toLowerCase()
  if (model?.startsWith('gemini')) {
    return 'gemini'
  }

  return 'openai'
}

// Models retired by their providers; upgrade them to the current default before calling the API.
const RETIRED_MODELS = new Set(['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.0-pro', 'gemini-pro'])

function resolveModel(provider: AIProvider, requestedModel?: string | null) {
  const trimmedModel = requestedModel?.trim()
  if (!trimmedModel) {
    return DEFAULT_MODEL_BY_PROVIDER[provider]
  }

  if (RETIRED_MODELS.has(trimmedModel.toLowerCase())) {
    return DEFAULT_MODEL_BY_PROVIDER[provider]
  }

  if (provider === 'gemini' && !trimmedModel.toLowerCase().startsWith('gemini')) {
    return DEFAULT_MODEL_BY_PROVIDER.gemini
  }

  if (provider === 'openai' && trimmedModel.toLowerCase().startsWith('gemini')) {
    return DEFAULT_MODEL_BY_PROVIDER.openai
  }

  return trimmedModel
}

function buildCapabilitiesInstructions(agentConfig?: Partial<AIAgentConfig> | null) {
  const rules: string[] = []

  if (agentConfig?.canAccessInventory) {
    rules.push('Puedes usar la información de inventario disponible para confirmar stock o disponibilidad.')
  } else {
    rules.push('No afirmes disponibilidad o stock si esa información no viene explícitamente en el contexto.')
  }

  if (agentConfig?.canAccessPrices) {
    rules.push('Puedes usar la información de precios cuando esté disponible en el contexto.')
  } else {
    rules.push('No inventes precios ni promociones si no aparecen en el contexto.')
  }

  if (agentConfig?.canRecommendProducts) {
    rules.push('Puedes sugerir productos relacionados cuando la consulta del cliente lo amerite.')
  } else {
    rules.push('No recomiendes productos adicionales si no te lo piden de forma explícita.')
  }

  return rules
}

function buildAgentSystemPrompt(params: GenerateParams) {
  const agentConfig = params.agentConfig
  const promptSections = [
    agentConfig?.mainPrompt?.trim() || 'Eres un asistente virtual profesional del negocio NEXA.',
    `Tono del agente: ${agentConfig?.tone?.trim() || 'Profesional y amable'}.`,
    ...buildCapabilitiesInstructions(agentConfig)
  ]

  if (params.businessContext) {
    promptSections.push(`Contexto del negocio:\n${params.businessContext}`)
  }

  if (params.knowledgeChunks?.length) {
    promptSections.push(`Base de conocimiento:\n${params.knowledgeChunks.join('\n')}`)
  }

  if (params.products?.length) {
    const productList = params.products
      .map((product) => `- ${product.name} (id:${product.id}${product.sku ? `, sku:${product.sku}` : ''})`)
      .join('\n')
    promptSections.push(`Productos relevantes:\n${productList}`)
  }

  promptSections.push('Responde en espanol claro, util y directo. Si falta informacion, dilo con honestidad.')

  return promptSections.join('\n\n')
}

function createGeminiModel(modelName: string) {
  if (!geminiApiKey) {
    return null
  }

  if (geminiApiKeyLooksLikeBearer) {
    console.warn(
      'GEMINI_API_KEY appears to contain an OAuth access token rather than a Google Cloud API key. ' +
      'The current Gemini provider implementation expects a Cloud API key in GEMINI_API_KEY.'
    )
    return null
  }

  try {
    const genAI = new GoogleGenerativeAI(geminiApiKey)
    return genAI.getGenerativeModel({ model: modelName })
  } catch (error: any) {
    console.error('Gemini client initialization failed:', error?.message || error)
    return null
  }
}

async function generateWithGemini(params: GenerateParams, modelName: string): Promise<string> {
  const geminiClient = createGeminiModel(modelName)
  if (!geminiClient) {
    throw new Error('Gemini client not initialized')
  }

  const fullPrompt = `${buildAgentSystemPrompt(params)}\n\nUsuario: ${params.message}\nAsistente:`
  const result = await geminiClient.generateContent(fullPrompt)
  const response = await result.response
  return response.text()
}

async function generateWithOpenAI(params: GenerateParams, modelName: string): Promise<string> {
  if (!openaiApiKey) {
    throw new Error('Missing OPENAI_API_KEY')
  }

  const payload = {
    model: modelName,
    messages: [
      { role: 'system', content: buildAgentSystemPrompt(params) },
      { role: 'user', content: params.message }
    ],
    max_tokens: 800,
    temperature: params.agentConfig?.temperature ?? 0.7
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${openaiApiKey}`
    },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`OpenAI error: ${response.status} ${text}`)
  }

  const body = await response.json()
  return body.choices?.[0]?.message?.content ?? ''
}

async function runProvider(provider: AIProvider, params: GenerateParams) {
  const model = resolveModel(provider, params.agentConfig?.model)

  if (provider === 'gemini') {
    const reply = await generateWithGemini(params, model)
    return { reply, raw: { provider, model } }
  }

  const reply = await generateWithOpenAI(params, model)
  return { reply, raw: { provider, model } }
}

function getAlternativeProvider(provider: AIProvider): AIProvider | null {
  if (provider === 'gemini' && openaiApiKey) {
    return 'openai'
  }

  if (provider === 'openai' && geminiApiKey && !geminiApiKeyLooksLikeBearer) {
    return 'gemini'
  }

  return null
}

function getProviderFailureReason(provider: AIProvider) {
  if (provider === 'gemini') {
    return geminiApiKeyLooksLikeBearer ? 'gemini_invalid_key' : 'gemini_not_configured'
  }

  return 'openai_not_configured'
}

export async function generateAIResponse(params: GenerateParams): Promise<{ reply: string; raw?: any }> {
  const fallbackReply = getFallbackReply(params.agentConfig)

  if (USE_MOCK_AI) {
    return { reply: fallbackReply, raw: { mock: true } }
  }

  const preferredProvider = inferProvider(params.agentConfig)

  try {
    return await runProvider(preferredProvider, params)
  } catch (preferredError: any) {
    console.error(`${preferredProvider} provider failed:`, preferredError)

    const alternativeProvider = getAlternativeProvider(preferredProvider)
    if (alternativeProvider) {
      try {
        const fallbackResult = await runProvider(alternativeProvider, params)
        return {
          ...fallbackResult,
          raw: {
            ...fallbackResult.raw,
            fallbackFrom: preferredProvider
          }
        }
      } catch (alternativeError: any) {
        console.error(`${alternativeProvider} provider failed after fallback:`, alternativeError)
        return {
          reply: fallbackReply,
          raw: {
            provider: preferredProvider,
            fallbackProvider: alternativeProvider,
            error: alternativeError?.message || String(alternativeError)
          }
        }
      }
    }

    return {
      reply: fallbackReply,
      raw: {
        provider: preferredProvider,
        reason: getProviderFailureReason(preferredProvider),
        error: preferredError?.message || String(preferredError)
      }
    }
  }
}

export function extractIntent(message: string): string {
  const text = message.toLowerCase()
  if (/(comprar|quiero comprar|precio|cost|coste|cuesta)/.test(text)) return 'purchase'
  if (/(precio|cuánto|valor)/.test(text)) return 'price_check'
  if (/(stock|disponible|existencias|hay stock)/.test(text)) return 'stock_check'
  if (/(devoluci|devolver|cambio|garantía)/.test(text)) return 'returns'
  if (/(recomend|sugerir|sugerencia)/.test(text)) return 'recommendation'
  if (/(ayuda|soporte|problema|error)/.test(text)) return 'support'
  return 'unknown'
}

export function extractMentionedProducts(message: string, products: Array<{ id: number; name: string; sku?: string }>) {
  const text = message.toLowerCase()
  const mentioned: Array<{ id: number; name: string }> = []
  for (const product of products || []) {
    const name = product.name.toLowerCase()
    if (name.length >= 3 && text.includes(name)) {
      mentioned.push({ id: product.id, name: product.name })
    } else if (product.sku && text.includes(product.sku.toLowerCase())) {
      mentioned.push({ id: product.id, name: product.name })
    }
  }
  return mentioned
}

export default { generateAIResponse, extractIntent, extractMentionedProducts }

import fs from 'fs/promises'
import path from 'path'

export type AIProvider = 'gemini' | 'openai'

export interface AIAgentConfig {
  provider: AIProvider
  name: string
  tone: string
  mainPrompt: string
  welcomeMessage?: string | null
  fallbackMessage?: string | null
  model: string
  temperature: number
  canAccessInventory: boolean
  canAccessPrices: boolean
  canRecommendProducts: boolean
}

const DEFAULT_MODEL_BY_PROVIDER: Record<AIProvider, string> = {
  gemini: 'gemini-2.5-flash',
  openai: 'gpt-4o-mini'
}

function getEnvDefaultProvider(): AIProvider {
  const envProvider = process.env.AI_PROVIDER?.trim().toLowerCase()
  if (envProvider === 'gemini' || envProvider === 'openai') {
    return envProvider
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    return 'gemini'
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return 'openai'
  }
  return 'gemini'
}

function inferProvider(config?: Partial<AIAgentConfig> | null): AIProvider {
  if (config?.provider === 'gemini' || config?.provider === 'openai') {
    return config.provider
  }

  const model = config?.model?.trim().toLowerCase()
  if (model?.startsWith('gemini')) {
    return 'gemini'
  }
  if (model?.startsWith('gpt')) {
    return 'openai'
  }

  return getEnvDefaultProvider()
}

// Models retired by their providers. Any stored/incoming reference to these is
// silently upgraded to the current default so a stale frontend value can't break chat.
const RETIRED_MODELS = new Set(['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-1.0-pro', 'gemini-pro'])

function normalizeModel(provider: AIProvider, model?: string | null) {
  const trimmedModel = model?.trim()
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

function normalizeConfig(config?: Partial<AIAgentConfig> | null): AIAgentConfig {
  const provider = inferProvider(config)
  const defaultProviderConfig: AIAgentConfig = {
    ...defaultConfig,
    provider,
    model: DEFAULT_MODEL_BY_PROVIDER[provider]
  }

  return {
    ...defaultProviderConfig,
    ...config,
    provider,
    model: normalizeModel(provider, config?.model ?? defaultProviderConfig.model)
  }
}

const defaultConfig: AIAgentConfig = {
  provider: getEnvDefaultProvider(),
  name: 'NEXA Bot',
  tone: 'Profesional y amable',
  mainPrompt: 'Eres un asistente virtual profesional del negocio NEXA. Tu función es responder a clientes desde el chat web de forma clara, amable y útil.',
  welcomeMessage: 'Hola, ¿en qué puedo ayudarte hoy?',
  fallbackMessage: 'Lo siento, no tengo suficiente información para responder esa pregunta.',
  model: DEFAULT_MODEL_BY_PROVIDER[getEnvDefaultProvider()],
  temperature: 0.7,
  canAccessInventory: true,
  canAccessPrices: true,
  canRecommendProducts: true
}

const configFilePath = path.join(process.cwd(), 'data', 'ai-agent-config.json')

async function ensureConfigFile() {
  const dir = path.dirname(configFilePath)
  await fs.mkdir(dir, { recursive: true })
  try {
    await fs.access(configFilePath)
  } catch {
    await fs.writeFile(configFilePath, JSON.stringify({}), 'utf8')
  }
}

async function readConfigs(): Promise<Record<number, AIAgentConfig>> {
  try {
    await ensureConfigFile()
    const raw = await fs.readFile(configFilePath, 'utf8')
    return raw.trim().length ? (JSON.parse(raw) as Record<number, AIAgentConfig>) : {}
  } catch {
    return {}
  }
}

async function writeConfigs(configs: Record<number, AIAgentConfig>) {
  await ensureConfigFile()
  await fs.writeFile(configFilePath, JSON.stringify(configs, null, 2), 'utf8')
}

export async function getAIAgentConfigByBusinessId(businessId: number): Promise<AIAgentConfig> {
  const configs = await readConfigs()
  return normalizeConfig(configs[businessId])
}

export async function upsertAIAgentConfigForBusinessId(
  businessId: number,
  config: AIAgentConfig
): Promise<AIAgentConfig> {
  const configs = await readConfigs()
  configs[businessId] = normalizeConfig(config)
  await writeConfigs(configs)
  return configs[businessId]
}

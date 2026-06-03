"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAIAgentConfigByBusinessId = getAIAgentConfigByBusinessId;
exports.upsertAIAgentConfigForBusinessId = upsertAIAgentConfigForBusinessId;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const DEFAULT_MODEL_BY_PROVIDER = {
    gemini: 'gemini-1.5-flash',
    openai: 'gpt-4o-mini'
};
function getEnvDefaultProvider() {
    const envProvider = process.env.AI_PROVIDER?.trim().toLowerCase();
    if (envProvider === 'gemini' || envProvider === 'openai') {
        return envProvider;
    }
    if (process.env.GEMINI_API_KEY?.trim()) {
        return 'gemini';
    }
    if (process.env.OPENAI_API_KEY?.trim()) {
        return 'openai';
    }
    return 'gemini';
}
function inferProvider(config) {
    if (config?.provider === 'gemini' || config?.provider === 'openai') {
        return config.provider;
    }
    const model = config?.model?.trim().toLowerCase();
    if (model?.startsWith('gemini')) {
        return 'gemini';
    }
    if (model?.startsWith('gpt')) {
        return 'openai';
    }
    return getEnvDefaultProvider();
}
function normalizeModel(provider, model) {
    const trimmedModel = model?.trim();
    if (!trimmedModel) {
        return DEFAULT_MODEL_BY_PROVIDER[provider];
    }
    if (provider === 'gemini' && !trimmedModel.toLowerCase().startsWith('gemini')) {
        return DEFAULT_MODEL_BY_PROVIDER.gemini;
    }
    if (provider === 'openai' && trimmedModel.toLowerCase().startsWith('gemini')) {
        return DEFAULT_MODEL_BY_PROVIDER.openai;
    }
    return trimmedModel;
}
function normalizeConfig(config) {
    const provider = inferProvider(config);
    const defaultProviderConfig = {
        ...defaultConfig,
        provider,
        model: DEFAULT_MODEL_BY_PROVIDER[provider]
    };
    return {
        ...defaultProviderConfig,
        ...config,
        provider,
        model: normalizeModel(provider, config?.model ?? defaultProviderConfig.model)
    };
}
const defaultConfig = {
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
};
const configFilePath = path_1.default.join(process.cwd(), 'data', 'ai-agent-config.json');
async function ensureConfigFile() {
    const dir = path_1.default.dirname(configFilePath);
    await promises_1.default.mkdir(dir, { recursive: true });
    try {
        await promises_1.default.access(configFilePath);
    }
    catch {
        await promises_1.default.writeFile(configFilePath, JSON.stringify({}), 'utf8');
    }
}
async function readConfigs() {
    try {
        await ensureConfigFile();
        const raw = await promises_1.default.readFile(configFilePath, 'utf8');
        return raw.trim().length ? JSON.parse(raw) : {};
    }
    catch {
        return {};
    }
}
async function writeConfigs(configs) {
    await ensureConfigFile();
    await promises_1.default.writeFile(configFilePath, JSON.stringify(configs, null, 2), 'utf8');
}
async function getAIAgentConfigByBusinessId(businessId) {
    const configs = await readConfigs();
    return normalizeConfig(configs[businessId]);
}
async function upsertAIAgentConfigForBusinessId(businessId, config) {
    const configs = await readConfigs();
    configs[businessId] = normalizeConfig(config);
    await writeConfigs(configs);
    return configs[businessId];
}

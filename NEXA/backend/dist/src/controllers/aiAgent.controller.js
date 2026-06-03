"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAIAgentConfig = getAIAgentConfig;
exports.updateAIAgentConfig = updateAIAgentConfig;
const zod_1 = require("zod");
const aiAgent_service_1 = require("../services/aiAgent.service");
const logger_service_1 = require("../services/logger.service");
const aiAgentConfigSchema = zod_1.z.object({
    provider: zod_1.z.enum(['gemini', 'openai']).default('gemini'),
    name: zod_1.z.string().min(1),
    tone: zod_1.z.string().min(1),
    mainPrompt: zod_1.z.string().min(1),
    welcomeMessage: zod_1.z.string().optional(),
    fallbackMessage: zod_1.z.string().optional(),
    model: zod_1.z.string().min(1),
    temperature: zod_1.z.number().min(0).max(2),
    canAccessInventory: zod_1.z.boolean().default(false),
    canAccessPrices: zod_1.z.boolean().default(false),
    canRecommendProducts: zod_1.z.boolean().default(false)
});
async function getAIAgentConfig(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('aiAgent.get.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        const config = await (0, aiAgent_service_1.getAIAgentConfigByBusinessId)(businessId);
        (0, logger_service_1.logInfo)('aiAgent.get.success', { businessId });
        return res.json(config);
    }
    catch (err) {
        (0, logger_service_1.logError)('aiAgent.get.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function updateAIAgentConfig(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('aiAgent.update.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = aiAgentConfigSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, logger_service_1.logError)('aiAgent.update.invalid_payload', { businessId, body: req.body });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
        const config = await (0, aiAgent_service_1.upsertAIAgentConfigForBusinessId)(businessId, parsed.data);
        (0, logger_service_1.logInfo)('aiAgent.update.success', { businessId });
        return res.json(config);
    }
    catch (err) {
        (0, logger_service_1.logError)('aiAgent.update.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}

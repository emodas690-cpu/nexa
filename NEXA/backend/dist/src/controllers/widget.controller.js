"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleMessage = handleMessage;
exports.getWidgetConfig = getWidgetConfig;
exports.getWidgetConfigForBusiness = getWidgetConfigForBusiness;
exports.updateWidgetConfigForBusiness = updateWidgetConfigForBusiness;
const zod_1 = require("zod");
const ai_service_1 = __importDefault(require("../services/ai.service"));
const aiAgent_service_1 = require("../services/aiAgent.service");
const widget_service_1 = require("../services/widget.service");
const conversation_service_1 = require("../services/conversation.service");
const logger_service_1 = require("../services/logger.service");
const payloadSchema = zod_1.z.object({
    businessPublicId: zod_1.z.string().optional(),
    sessionId: zod_1.z.string().optional(),
    visitorName: zod_1.z.string().optional(),
    visitorEmail: zod_1.z.string().email().optional(),
    message: zod_1.z.string().min(1),
    businessContext: zod_1.z.string().optional(),
    knowledgeChunks: zod_1.z.array(zod_1.z.string()).optional(),
    products: zod_1.z.array(zod_1.z.object({ id: zod_1.z.number().int(), name: zod_1.z.string(), sku: zod_1.z.string().optional() })).optional()
});
const widgetConfigSchema = zod_1.z.object({
    businessPublicId: zod_1.z.string().min(1)
});
const widgetUpdateSchema = zod_1.z.object({
    primaryColor: zod_1.z.string().optional(),
    position: zod_1.z.enum(['left', 'right']).optional(),
    initialMessage: zod_1.z.string().optional(),
    title: zod_1.z.string().optional(),
    agentName: zod_1.z.string().optional(),
    showBranding: zod_1.z.boolean().optional()
});
async function handleMessage(req, res) {
    const parsed = payloadSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, logger_service_1.logError)('widget.handleMessage.invalid_payload', { body: req.body });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { businessPublicId, sessionId, visitorName, visitorEmail, message, businessContext, knowledgeChunks, products } = parsed.data;
    const business = await (0, widget_service_1.findBusinessByPublicId)(businessPublicId);
    if (!business) {
        (0, logger_service_1.logError)('widget.handleMessage.business_not_found', { businessPublicId });
        return res.status(404).json({ error: 'Business not found for widget interaction' });
    }
    const isHumanRequest = /(hablar con humano|agente|atención humana|asesor|operador)/i.test(message);
    (0, logger_service_1.logInfo)('widget.handleMessage.request', { businessPublicId, sessionId, isHumanRequest });
    try {
        const agentConfig = await (0, aiAgent_service_1.getAIAgentConfigByBusinessId)(business.id);
        const intent = ai_service_1.default.extractIntent(message);
        const mentioned = ai_service_1.default.extractMentionedProducts(message, products || []);
        const resolvedBusinessContext = businessContext ||
            [business.name, business.email, business.phone, business.address, business.hours]
                .filter(Boolean)
                .join('\n');
        const ai = isHumanRequest
            ? { reply: agentConfig.fallbackMessage || 'Te derivaremos con un asesor.', raw: { humanTransfer: true } }
            : await ai_service_1.default.generateAIResponse({
                message,
                businessContext: resolvedBusinessContext,
                knowledgeChunks,
                products,
                agentConfig
            });
        (0, logger_service_1.logAIResponse)({
            businessId: business.id,
            businessPublicId,
            sessionId,
            message,
            reply: ai.reply,
            raw: ai.raw
        });
        await (0, conversation_service_1.recordConversationInteraction)({
            businessId: business.id,
            sessionId,
            visitorName,
            visitorEmail,
            message,
            reply: ai.reply,
            requiresHuman: isHumanRequest
        });
        return res.json({
            reply: ai.reply,
            intent,
            mentionedProducts: mentioned,
            raw: ai.raw
        });
    }
    catch (err) {
        (0, logger_service_1.logError)('widget.handleMessage.failed', { error: err.message, stack: err.stack, businessPublicId, sessionId });
        return res.status(500).json({ error: err.message || String(err) });
    }
}
async function getWidgetConfig(req, res) {
    const parsed = widgetConfigSchema.safeParse(req.params);
    if (!parsed.success) {
        (0, logger_service_1.logError)('widget.getConfig.invalid_params', { params: req.params });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { businessPublicId } = parsed.data;
    const business = await (0, widget_service_1.findBusinessByPublicId)(businessPublicId);
    if (!business) {
        (0, logger_service_1.logError)('widget.getConfig.business_not_found', { businessPublicId });
        return res.status(404).json({ error: 'Widget configuration not found' });
    }
    const config = await (0, widget_service_1.getWidgetConfigByBusinessId)(business.id);
    (0, logger_service_1.logInfo)('widget.getConfig.success', { businessId: business.id, businessPublicId });
    return res.json(config);
}
async function getWidgetConfigForBusiness(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('widget.getConfigForBusiness.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        const config = await (0, widget_service_1.getWidgetConfigByBusinessId)(businessId);
        (0, logger_service_1.logInfo)('widget.getConfigForBusiness.success', { businessId });
        return res.json(config);
    }
    catch (err) {
        (0, logger_service_1.logError)('widget.getConfigForBusiness.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function updateWidgetConfigForBusiness(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('widget.updateConfig.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const bodyParse = widgetUpdateSchema.safeParse(req.body);
    if (!bodyParse.success) {
        (0, logger_service_1.logError)('widget.updateConfig.invalid_payload', { businessId, body: req.body });
        return res.status(400).json({ error: bodyParse.error.flatten() });
    }
    try {
        const config = await (0, widget_service_1.upsertWidgetConfig)(businessId, bodyParse.data);
        (0, logger_service_1.logInfo)('widget.updateConfig.success', { businessId });
        return res.json(config);
    }
    catch (err) {
        (0, logger_service_1.logError)('widget.updateConfig.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBusiness = getBusiness;
exports.updateBusiness = updateBusiness;
const zod_1 = require("zod");
const prisma_1 = require("../prisma");
const logger_service_1 = require("../services/logger.service");
const businessUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    email: zod_1.z.string().email().optional(),
    phone: zod_1.z.string().optional(),
    address: zod_1.z.string().optional(),
    hours: zod_1.z.string().optional()
});
async function getBusiness(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('business.get.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        const business = await prisma_1.prisma.business.findUnique({
            where: { id: businessId }
        });
        if (!business) {
            (0, logger_service_1.logError)('business.get.not_found', { businessId });
            return res.status(404).json({ error: 'Business no encontrada' });
        }
        (0, logger_service_1.logInfo)('business.get.success', { businessId });
        return res.json(business);
    }
    catch (err) {
        (0, logger_service_1.logError)('business.get.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function updateBusiness(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('business.update.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = businessUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
        (0, logger_service_1.logError)('business.update.invalid_payload', { businessId, body: req.body });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
        const business = await prisma_1.prisma.business.update({
            where: { id: businessId },
            data: parsed.data
        });
        (0, logger_service_1.logInfo)('business.update.success', { businessId });
        return res.json(business);
    }
    catch (err) {
        (0, logger_service_1.logError)('business.update.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}

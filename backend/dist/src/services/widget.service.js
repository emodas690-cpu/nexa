"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultWidgetConfig = void 0;
exports.findBusinessByPublicId = findBusinessByPublicId;
exports.getWidgetConfigByBusinessId = getWidgetConfigByBusinessId;
exports.upsertWidgetConfig = upsertWidgetConfig;
const prisma_1 = require("../prisma");
exports.defaultWidgetConfig = {
    primaryColor: '#4F46E5',
    position: 'right',
    initialMessage: 'Hola, soy el asistente de NEXA. ¿En qué puedo ayudarte hoy?',
    title: 'Asistente NEXA',
    agentName: 'NEXA',
    showBranding: true
};
async function findBusinessByPublicId(publicId) {
    if (!publicId) {
        return prisma_1.prisma.business.findFirst();
    }
    const maybeId = Number(publicId);
    const orClause = [{ publicId }, { name: publicId }];
    if (!Number.isNaN(maybeId)) {
        orClause.push({ id: maybeId });
    }
    return prisma_1.prisma.business.findFirst({
        where: {
            OR: orClause
        }
    });
}
async function getWidgetConfigByBusinessId(businessId) {
    const setting = await prisma_1.prisma.widgetSetting.findUnique({
        where: { businessId }
    });
    if (setting) {
        return {
            primaryColor: setting.primaryColor,
            position: setting.position,
            initialMessage: setting.initialMessage,
            title: setting.title,
            agentName: setting.agentName,
            showBranding: setting.showBranding
        };
    }
    return exports.defaultWidgetConfig;
}
async function upsertWidgetConfig(businessId, data) {
    return prisma_1.prisma.widgetSetting.upsert({
        where: { businessId },
        create: {
            businessId,
            primaryColor: data.primaryColor ?? exports.defaultWidgetConfig.primaryColor,
            position: data.position ?? exports.defaultWidgetConfig.position,
            initialMessage: data.initialMessage ?? exports.defaultWidgetConfig.initialMessage,
            title: data.title ?? exports.defaultWidgetConfig.title,
            agentName: data.agentName ?? exports.defaultWidgetConfig.agentName,
            showBranding: data.showBranding ?? exports.defaultWidgetConfig.showBranding
        },
        update: {
            primaryColor: data.primaryColor ?? undefined,
            position: data.position ?? undefined,
            initialMessage: data.initialMessage ?? undefined,
            title: data.title ?? undefined,
            agentName: data.agentName ?? undefined,
            showBranding: data.showBranding ?? undefined
        }
    });
}

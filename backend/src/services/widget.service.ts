import { prisma } from '../prisma'

export interface WidgetConfigData {
  primaryColor?: string
  position?: 'left' | 'right'
  initialMessage?: string
  title?: string
  agentName?: string
  showBranding?: boolean
}

export const defaultWidgetConfig = {
  primaryColor: '#4F46E5',
  position: 'right' as const,
  initialMessage: 'Hola, soy el asistente de NEXA. ¿En qué puedo ayudarte hoy?',
  title: 'Asistente NEXA',
  agentName: 'NEXA',
  showBranding: true
}

export async function findBusinessByPublicId(publicId?: string) {
  if (!publicId) {
    return prisma.business.findFirst()
  }

  const maybeId = Number(publicId)
  const orClause: Array<Record<string, unknown>> = [{ publicId }, { name: publicId }]
  if (!Number.isNaN(maybeId)) {
    orClause.push({ id: maybeId })
  }

  return prisma.business.findFirst({
    where: {
      OR: orClause
    }
  })
}

export async function getWidgetConfigByBusinessId(businessId: number) {
  const setting = await prisma.widgetSetting.findUnique({
    where: { businessId }
  })

  if (setting) {
    return {
      primaryColor: setting.primaryColor,
      position: setting.position,
      initialMessage: setting.initialMessage,
      title: setting.title,
      agentName: setting.agentName,
      showBranding: setting.showBranding
    }
  }

  return defaultWidgetConfig
}

export async function upsertWidgetConfig(businessId: number, data: WidgetConfigData) {
  return prisma.widgetSetting.upsert({
    where: { businessId },
    create: {
      businessId,
      primaryColor: data.primaryColor ?? defaultWidgetConfig.primaryColor,
      position: data.position ?? defaultWidgetConfig.position,
      initialMessage: data.initialMessage ?? defaultWidgetConfig.initialMessage,
      title: data.title ?? defaultWidgetConfig.title,
      agentName: data.agentName ?? defaultWidgetConfig.agentName,
      showBranding: data.showBranding ?? defaultWidgetConfig.showBranding
    },
    update: {
      primaryColor: data.primaryColor ?? undefined,
      position: data.position ?? undefined,
      initialMessage: data.initialMessage ?? undefined,
      title: data.title ?? undefined,
      agentName: data.agentName ?? undefined,
      showBranding: data.showBranding ?? undefined
    }
  })
}

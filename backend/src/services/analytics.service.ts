import { prisma } from '../prisma'

export async function getDashboardAnalytics(businessId: number) {
  const [totalConversations, openConversations, closedConversations, recentVisitorQuestions] = await Promise.all([
    prisma.conversation.count({ where: { businessId } }),
    prisma.conversation.count({ where: { businessId, status: 'OPEN' } }),
    prisma.conversation.count({ where: { businessId, status: 'CLOSED' } }),
    prisma.conversationMessage.count({
      where: {
        conversation: { businessId },
        sender: 'visitor',
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      }
    })
  ])

  const conversations = await prisma.conversation.findMany({
    where: { businessId },
    include: {
      messages: true
    }
  })

  const averageMessagesPerConversation = conversations.length
    ? Math.round(
        conversations.reduce((sum: number, conversation: any) => sum + conversation.messages.length, 0) /
          conversations.length
      )
    : 0

  return {
    totalConversations,
    openConversations,
    closedConversations,
    recentVisitorQuestions,
    averageMessagesPerConversation
  }
}

export async function getRecentVisitorQuestions(businessId: number) {
  const messages = await prisma.conversationMessage.findMany({
    where: {
      conversation: { businessId },
      sender: 'visitor'
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
    select: {
      id: true,
      text: true,
      createdAt: true,
      conversation: {
        select: {
          id: true,
          status: true,
          visitorName: true,
          visitorEmail: true
        }
      }
    }
  })

  return messages.map((message) => ({
    id: message.id,
    text: message.text,
    createdAt: message.createdAt,
    conversationId: message.conversation.id,
    status: message.conversation.status,
    visitorName: message.conversation.visitorName,
    visitorEmail: message.conversation.visitorEmail
  }))
}

export async function getProductMentionMetrics(businessId: number) {
  const [products, messages] = await Promise.all([
    prisma.product.findMany({ where: { businessId } }),
    prisma.conversationMessage.findMany({
      where: {
        conversation: { businessId },
        sender: 'visitor'
      },
      select: {
        text: true,
        createdAt: true,
        conversationId: true
      }
    })
  ])

  const productMentions = products
    .map((product: any) => {
      const normalizedName = product.name.toLowerCase()
      const normalizedSku = product.sku?.toLowerCase() || ''
      let count = 0
      let lastMentionedAt: Date | null = null

      messages.forEach((message: any) => {
        const content = message.text.toLowerCase()
        const matchesName = normalizedName && content.includes(normalizedName)
        const matchesSku = normalizedSku && content.includes(normalizedSku)

        if (matchesName || matchesSku) {
          count += 1
          if (!lastMentionedAt || message.createdAt > lastMentionedAt) {
            lastMentionedAt = message.createdAt
          }
        }
      })

      return {
        id: product.id,
        name: product.name,
        mentions: count,
        lastMentionedAt
      }
    })
    .filter((item) => item.mentions > 0)
    .sort((a, b) => b.mentions - a.mentions || Number(b.lastMentionedAt || 0) - Number(a.lastMentionedAt || 0))

  return {
    topProducts: productMentions.slice(0, 10),
    totalMentionedProducts: productMentions.length
  }
}

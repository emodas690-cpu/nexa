import { prisma } from '../prisma'

export interface RecordConversationInteractionArgs {
  businessId: number
  message: string
  reply: string
  sessionId?: string
  visitorName?: string
  visitorEmail?: string
  requiresHuman?: boolean
}

export async function findOrCreateConversation(args: {
  businessId: number
  sessionId?: string
  visitorName?: string
  visitorEmail?: string
}) {
  const { businessId, sessionId, visitorEmail, visitorName } = args

  if (sessionId) {
    const existing = await prisma.conversation.findFirst({
      where: {
        businessId,
        sessionId
      }
    })

    if (existing) {
      return existing
    }
  }

  return prisma.conversation.create({
    data: {
      businessId,
      sessionId,
      visitorName,
      visitorEmail,
      status: 'OPEN'
    }
  })
}

export async function recordConversationInteraction(args: RecordConversationInteractionArgs) {
  const conversation = await findOrCreateConversation({
    businessId: args.businessId,
    sessionId: args.sessionId,
    visitorName: args.visitorName,
    visitorEmail: args.visitorEmail
  })

  if (args.requiresHuman && !conversation.requiresHuman) {
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        requiresHuman: true,
        status: 'PENDING'
      }
    })
  }

  await prisma.conversationMessage.createMany({
    data: [
      {
        conversationId: conversation.id,
        sender: 'visitor',
        text: args.message
      },
      {
        conversationId: conversation.id,
        sender: 'assistant',
        text: args.reply
      }
    ]
  })

  return conversation
}

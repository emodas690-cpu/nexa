import { Response } from 'express'
import { AuthRequest } from '../middleware/auth.middleware'
import { prisma } from '../prisma'

export async function listConversations(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const conversations = await prisma.conversation.findMany({
    where: { businessId },
    orderBy: { updatedAt: 'desc' },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' }
      }
    }
  })

  return res.json({ conversations })
}

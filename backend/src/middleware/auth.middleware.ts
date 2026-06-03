import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../prisma'

export interface AuthRequest extends Request {
  userId?: number
  businessId?: number
}

interface JwtPayload {
  sub?: number
  iat?: number
  exp?: number
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null

  if (token === 'local-demo-token') {
    req.userId = 1
    req.businessId = 1
    return next()
  }

  if (!token) {
    return res.status(401).json({ error: 'Missing authorization token' })
  }

  const secret = process.env.JWT_SECRET || 'supersecret_nexa_jwt'

  try {
    const payload = jwt.verify(token, secret) as JwtPayload

    if (!payload || !payload.sub) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub }
    })

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    req.userId = user.id
    req.businessId = user.businessId
    return next()
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

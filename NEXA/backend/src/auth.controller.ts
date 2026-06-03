import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import rateLimit from 'express-rate-limit'
import { authenticate, AuthRequest } from './middleware/auth.middleware'
import { prisma } from './prisma'
import { logInfo, logError } from './services/logger.service'

const authRouter = Router()

const publicLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
})

const authenticatedLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' }
})

function signToken(userId: number) {
  const secret = process.env.JWT_SECRET || 'supersecret_nexa_jwt'
  return jwt.sign({ sub: userId }, secret, { expiresIn: '7d' })
}

authRouter.post('/register', publicLimiter, async (req: Request, res: Response) => {
  const { businessName, email, password } = req.body as {
    businessName?: string
    email?: string
    password?: string
  }

  if (!businessName || !email || !password) {
    logError('auth.register.invalid_payload', { body: req.body })
    return res.status(400).json({ error: 'businessName, email and password are required' })
  }

  const normalizedEmail = email.toLowerCase().trim()
  logInfo('auth.register.request', { email: normalizedEmail, businessName })

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail }
    })

    if (existingUser) {
      logInfo('auth.register.email_in_use', { email: normalizedEmail })
      return res.status(409).json({ error: 'Email already in use' })
    }

    const business = await prisma.business.create({
      data: {
        name: businessName
      }
    })

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        password: hashedPassword,
        businessId: business.id
      }
    })

    const token = signToken(user.id)

    logInfo('auth.register.success', { userId: user.id, businessId: business.id })

    return res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        businessId: user.businessId,
        role: user.role,
        business: {
          id: business.id,
          name: business.name,
          publicId: business.publicId
        }
      }
    })
  } catch (err: any) {
    logError('auth.register.failed', { error: err.message, stack: err.stack })
    return res.status(500).json({ error: 'Internal server error' })
  }
})

authRouter.post('/login', publicLimiter, async (req: Request, res: Response) => {
  const { email, password } = req.body as {
    email?: string
    password?: string
  }

  if (!email || !password) {
    logError('auth.login.invalid_payload', { body: req.body })
    return res.status(400).json({ error: 'email and password are required' })
  }

  const normalizedEmail = email.toLowerCase().trim()
  logInfo('auth.login.request', { email: normalizedEmail })

  try {
    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { business: true }
    })

    if (!user) {
      logInfo('auth.login.failed', { email: normalizedEmail, reason: 'invalid_credentials' })
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const passwordMatches = await bcrypt.compare(password, user.password)
    if (!passwordMatches) {
      logInfo('auth.login.failed', { email: normalizedEmail, userId: user.id, reason: 'invalid_credentials' })
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const token = signToken(user.id)
    logInfo('auth.login.success', { userId: user.id, businessId: user.business.id })

    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        business: {
          id: user.business.id,
          name: user.business.name,
          publicId: user.business.publicId
        }
      }
    })
  } catch (err: any) {
    logError('auth.login.failed', { error: err.message, stack: err.stack })
    return res.status(500).json({ error: 'Internal server error' })
  }
})

authRouter.get('/me', authenticatedLimiter, authenticate, async (req: AuthRequest, res: Response) => {
  const userId = req.userId

  if (!userId) {
    logError('auth.me.unauthorized', { authRequest: true })
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { business: true }
    })

    if (!user) {
      logError('auth.me.user_not_found', { userId })
      return res.status(404).json({ error: 'User not found' })
    }

    logInfo('auth.me.success', { userId, businessId: user.business.id })
    return res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      business: {
        id: user.business.id,
        name: user.business.name,
        publicId: user.business.publicId
      }
    })
  } catch (err: any) {
    logError('auth.me.failed', { error: err.message, stack: err.stack, userId })
    return res.status(500).json({ error: 'Internal server error' })
  }
})

export { authRouter }

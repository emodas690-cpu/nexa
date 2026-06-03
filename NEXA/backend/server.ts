import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import { logRequest, logInfo, logError } from './src/services/logger.service'
import { authRouter } from './src/auth.controller'
import { categoryRouter } from './src/routes/category.routes'
import { productRouter } from './src/routes/product.routes'
import { inventoryRouter } from './src/routes/inventory.routes'
import { widgetRouter } from './src/routes/widget.routes'
import { analyticsRouter } from './src/routes/analytics.routes'
import { businessRouter } from './src/routes/business.routes'
import { conversationRouter } from './src/routes/conversation.routes'
import { knowledgeRouter } from './src/routes/knowledge.routes'
import { aiAgentRouter } from './src/routes/ai-agent.routes'
import { authenticate, AuthRequest } from './src/middleware/auth.middleware'
import { listBackups, performBackup } from './src/backup'
import path from 'path'

dotenv.config()

const app = express()
app.set('trust proxy', process.env.TRUST_PROXY === 'true' || process.env.NODE_ENV === 'production')
app.use(helmet())
app.use(compression())

// Allow frontend origin and cookies for authenticated requests
// Support multiple origins via comma-separated FRONTEND_ORIGIN
const rawOrigins = process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:5174'
const allowedOrigins = rawOrigins.split(',').map((s) => s.trim()).filter(Boolean)

app.use(
  cors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin) {
        return callback(null, true)
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('CORS origin not allowed'))
    },
    credentials: true,
    optionsSuccessStatus: 200
  })
)

app.use(express.json())

app.use((req, res, next) => {
  const startTime = Date.now()
  res.on('finish', () => logRequest(req, res, startTime))
  next()
})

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

app.use('/api/auth', authRouter)
app.use('/api/products', authenticatedLimiter, productRouter)
app.use('/api/categories', authenticatedLimiter, categoryRouter)
app.use('/api/inventory', authenticatedLimiter, inventoryRouter)
app.use('/api/widget', widgetRouter)
app.use('/api/analytics', authenticatedLimiter, analyticsRouter)
app.use('/api/business', authenticatedLimiter, businessRouter)
app.use('/api/ai-agent', authenticatedLimiter, aiAgentRouter)
app.use('/api/conversations', authenticatedLimiter, conversationRouter)
app.use('/api/knowledge', authenticatedLimiter, knowledgeRouter)

app.post('/admin/backup', authenticatedLimiter, authenticate, (req: AuthRequest, res) => {
  try {
    const backupPath = performBackup()
    logInfo('admin.backup.manual', {
      userId: req.userId,
      businessId: req.businessId,
      backupPath
    })
    return res.json({ message: 'Manual backup created', backupPath })
  } catch (error: any) {
    logError('admin.backup.failed', {
      error: error.message,
      stack: error.stack,
      userId: req.userId,
      businessId: req.businessId
    })
    return res.status(500).json({ error: 'Failed to create backup' })
  }
})

app.get('/admin/backups', authenticatedLimiter, authenticate, (_req: AuthRequest, res) => {
  try {
    const backups = listBackups()
    return res.json({ backups })
  } catch (error: any) {
    logError('admin.backup.list.failed', {
      error: error.message,
      stack: error.stack
    })
    return res.status(500).json({ error: 'Failed to list backups' })
  }
})

// serve uploaded files
const uploadsPath = path.join(process.cwd(), 'uploads')
app.use('/uploads', express.static(uploadsPath))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'NEXA backend is running' })
})

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

const port = Number(process.env.PORT || 4000)
if (require.main === module) {
  app.listen(port, () => {
    console.log(`NEXA backend listening on http://localhost:${port}`)
  })
}

export { app }

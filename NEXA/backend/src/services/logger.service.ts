import fs from 'fs'
import path from 'path'
import { format, transports, createLogger, Logger } from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'
import { Request, Response } from 'express'

const env = process.env.NODE_ENV || 'development'
const logRoot = path.join(process.cwd(), 'logs')
const logDirs = [logRoot, path.join(logRoot, 'errors'), path.join(logRoot, 'requests'), path.join(logRoot, 'ai')]

for (const dir of logDirs) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
}

const commonFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.splat(),
  format.json()
)

const consoleFormat = format.combine(
  format.colorize(),
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.printf(({ timestamp, level, message, stack, ...meta }) => {
    const metaString = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : ''
    return `${timestamp} ${level}: ${message}${stack ? `\n${stack}` : ''}${metaString}`
  })
)

function createDailyRotateLogger(filename: string, dirname: string, level: string) {
  return new DailyRotateFile({
    dirname,
    filename,
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxFiles: '14d',
    level,
    format: commonFormat
  })
}

const errorTransport = createDailyRotateLogger('error-%DATE%.log', path.join(logRoot, 'errors'), 'error')
const requestTransport = createDailyRotateLogger('request-%DATE%.log', path.join(logRoot, 'requests'), 'info')
const aiTransport = createDailyRotateLogger('ai-response-%DATE%.log', path.join(logRoot, 'ai'), 'info')

const consoleTransport = new transports.Console({ format: consoleFormat })

const logger: Logger = createLogger({
  level: env === 'production' ? 'info' : 'debug',
  format: commonFormat,
  transports: [errorTransport]
})

const requestLogger: Logger = createLogger({
  level: 'info',
  format: commonFormat,
  transports: [requestTransport]
})

const aiLogger: Logger = createLogger({
  level: 'info',
  format: commonFormat,
  transports: [aiTransport]
})

if (env !== 'production') {
  logger.add(consoleTransport)
  requestLogger.add(consoleTransport)
  aiLogger.add(consoleTransport)
} else {
  logger.add(new transports.Console({ format: format.combine(format.timestamp(), format.printf(({ timestamp, level, message, stack }) => `${timestamp} ${level}: ${message}${stack ? `\n${stack}` : ''}`)) }))
  requestLogger.add(new transports.Console({ format: format.combine(format.timestamp(), format.printf(({ timestamp, level, message, ...meta }) => `${timestamp} ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`)) }))
  aiLogger.add(new transports.Console({ format: format.combine(format.timestamp(), format.printf(({ timestamp, level, message, ...meta }) => `${timestamp} ${level}: ${message} ${Object.keys(meta).length ? JSON.stringify(meta) : ''}`)) }))
}

export function logRequest(req: Request, res: Response, startTime: number) {
  const durationMs = Date.now() - startTime
  requestLogger.info('request', {
    method: req.method,
    path: req.originalUrl,
    status: res.statusCode,
    durationMs,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    userId: (req as any).userId || null,
    businessId: (req as any).businessId || null
  })
}

export function logError(message: string, meta: Record<string, unknown> = {}) {
  logger.error(message, meta)
}

export function logInfo(message: string, meta: Record<string, unknown> = {}) {
  logger.info(message, meta)
}

export function logAIResponse(meta: Record<string, unknown>) {
  aiLogger.info('ai-response', meta)
}

export default logger

import cron from 'node-cron'
import fs from 'fs'
import path from 'path'

const backupDir = path.join(process.cwd(), 'backups')

if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true })
}

function resolveDatabasePath(): string {
  const rawPath = process.env.DATABASE_URL || 'file:dev.db'
  const dbPath = rawPath.startsWith('file:') ? rawPath.replace('file:', '') : rawPath
  return path.isAbsolute(dbPath) ? dbPath : path.join(process.cwd(), dbPath)
}

function cleanupOldBackups() {
  const files = fs.readdirSync(backupDir)
  const now = Date.now()
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000

  files.forEach((file) => {
    const filePath = path.join(backupDir, file)
    const stats = fs.statSync(filePath)
    if (now - stats.mtimeMs > sevenDaysMs) {
      fs.unlinkSync(filePath)
      console.log(`[Backup] Removed old backup: ${file}`)
    }
  })
}

export function listBackups() {
  const files = fs.readdirSync(backupDir)
    .filter((file) => file.endsWith('.db'))
    .map((file) => {
      const filePath = path.join(backupDir, file)
      const stats = fs.statSync(filePath)
      return {
        fileName: file,
        path: filePath,
        size: stats.size,
        modifiedAt: stats.mtime.toISOString()
      }
    })
    .sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime())

  return files
}

export function performBackup(): string {
  const dbPath = resolveDatabasePath()
  if (!fs.existsSync(dbPath)) {
    throw new Error(`Database file not found at ${dbPath}`)
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const backupPath = path.join(backupDir, `nexa-${timestamp}.db`)
  fs.copyFileSync(dbPath, backupPath)
  cleanupOldBackups()
  return backupPath
}

if (process.env.NODE_ENV !== 'test') {
  cron.schedule('0 2 * * *', () => {
    try {
      const backupPath = performBackup()
      console.log(`[Backup] Database backed up to ${backupPath}`)
    } catch (error) {
      console.error('[Backup] Error creating backup:', error)
    }
  })

  console.log('[Backup] Scheduler initialized. Daily backup scheduled at 2 AM.')
} else {
  console.log('[Backup] Scheduler disabled in test mode.')
}

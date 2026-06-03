import fs from 'fs/promises'
import path from 'path'
import { prisma } from '../prisma'
import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const UPLOADS_DIR = path.join(process.cwd(), 'uploads', 'knowledge')

const S3_BUCKET = process.env.S3_BUCKET || ''
const S3_REGION = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1'
let s3: S3Client | null = null
if (S3_BUCKET) {
  s3 = new S3Client({ region: S3_REGION })
}

async function ensureDirs() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true })
}

export async function listDocuments(businessId: number, opts?: { page?: number; pageSize?: number; q?: string; type?: string; status?: string }) {
  const page = opts?.page ?? 1
  const pageSize = opts?.pageSize ?? 20
  const where: any = { businessId }
  if (opts?.q) {
    where.OR = [
        { title: { contains: opts.q } },
        { fileName: { contains: opts.q } }
    ]
  }
  if (opts?.type) where.type = opts.type
  if (opts?.status) where.status = opts.status

  const total = await prisma.knowledgeDocument.count({ where })
  const items = await prisma.knowledgeDocument.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize })
  return { items, total }
}

export async function createDocument(opts: {
  businessId: number
  title: string
  type: string
  status: string
  notes?: string
  originalFileName: string
  buffer: Buffer
}) {
  await ensureDirs()
  const ext = path.extname(opts.originalFileName) || ''
  const storedName = `doc-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`

  let url: string | null = null

  if (s3) {
    // upload to S3
    const cmd = new PutObjectCommand({ Bucket: S3_BUCKET, Key: storedName, Body: opts.buffer, ContentType: 'application/octet-stream' })
    await s3.send(cmd)
    url = `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${storedName}`
  } else {
    const storedPath = path.join(UPLOADS_DIR, storedName)
    await fs.writeFile(storedPath, opts.buffer)
    url = `/uploads/knowledge/${encodeURIComponent(storedName)}`
  }

  const rec = await prisma.knowledgeDocument.create({
    data: {
      businessId: opts.businessId,
      title: opts.title,
      type: opts.type,
      status: opts.status,
      fileName: opts.originalFileName,
      storedName,
      notes: opts.notes || null,
      url
    }
  })

  return rec
}

export async function getDocumentById(id: number) {
  return prisma.knowledgeDocument.findUnique({ where: { id } })
}

export async function deleteDocument(id: number) {
  const rec = await prisma.knowledgeDocument.findUnique({ where: { id } })
  if (!rec) return false

  if (s3) {
    try {
      const cmd = new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: rec.storedName })
      await s3.send(cmd)
    } catch (e) {
      // ignore
    }
  } else {
    try {
      await fs.unlink(path.join(UPLOADS_DIR, rec.storedName))
    } catch (e) {
      // ignore
    }
  }

  await prisma.knowledgeDocument.delete({ where: { id } })
  return true
}

export async function generateSignedUrl(storedName: string, expiresSeconds = 3600) {
  if (!S3_BUCKET || !s3) return uploadsUrlFor(storedName)
  const cmd = new GetObjectCommand({ Bucket: S3_BUCKET, Key: storedName })
  return getSignedUrl(s3, cmd, { expiresIn: expiresSeconds })
}

export function uploadsUrlFor(storedFileName: string) {
  if (S3_BUCKET) return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${storedFileName}`
  return `/uploads/knowledge/${encodeURIComponent(storedFileName)}`
}

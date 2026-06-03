import { Response } from 'express'
import type { KnowledgeDocument } from '@prisma/client'
import multer from 'multer'
import { AuthRequest } from '../middleware/auth.middleware'
import * as knowledgeService from '../services/knowledge.service'

// multer memory storage
const storage = multer.memoryStorage()
const upload = multer({ storage })

export const uploadMiddleware = upload.single('file')

export async function listKnowledge(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const page = Math.max(1, Number(req.query.page || 1))
  const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize || 20)))
  const q = (req.query.q || '').toString()
  const type = req.query.type ? String(req.query.type) : undefined
  const status = req.query.status ? String(req.query.status) : undefined

  const result = await knowledgeService.listDocuments(businessId, { page, pageSize, q, type, status })

  const mapped = result.items.map((i: KnowledgeDocument) => ({
    id: i.id,
    title: i.title,
    type: i.type,
    status: i.status,
    fileName: i.fileName,
    notes: i.notes,
    createdAt: i.createdAt,
    url: i.url
  }))

  return res.json({ items: mapped, total: result.total, page, pageSize })
}

export async function uploadKnowledge(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  // multer has already populated req.file via middleware
  const anyReq = req as any
  const file = anyReq.file
  if (!file) return res.status(400).json({ error: 'Missing file' })

  const title = (req.body.title || '').toString()
  const type = (req.body.type || 'Manual').toString()
  const status = (req.body.status || 'Publicado').toString()
  const notes = (req.body.notes || '').toString()

  try {
    const rec = await knowledgeService.createDocument({
      businessId,
      title,
      type,
      status,
      notes,
      originalFileName: file.originalname,
      buffer: file.buffer
    })

    return res.status(201).json({
      id: rec.id,
      title: rec.title,
      type: rec.type,
      status: rec.status,
      fileName: rec.fileName,
      notes: rec.notes,
      createdAt: rec.createdAt,
      url: knowledgeService.uploadsUrlFor(rec.storedName)
    })
  } catch (e: any) {
    console.error('[knowledge] upload error', e)
    return res.status(500).json({ error: 'Could not save file' })
  }
}

export async function deleteKnowledge(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const id = Number(req.params.id || 0)
  if (!id) return res.status(400).json({ error: 'Invalid id' })

  const rec = await knowledgeService.getDocumentById(id)
  if (!rec || rec.businessId !== businessId) return res.status(404).json({ error: 'Not found' })

  const ok = await knowledgeService.deleteDocument(id)
  if (!ok) return res.status(500).json({ error: 'Could not delete' })
  return res.status(204).send()
}

export async function getSignedUrl(req: AuthRequest, res: Response) {
  const businessId = req.businessId
  if (!businessId) return res.status(401).json({ error: 'Unauthorized' })

  const id = Number(req.params.id || 0)
  if (!id) return res.status(400).json({ error: 'Invalid id' })

  const rec = await knowledgeService.getDocumentById(id)
  if (!rec || rec.businessId !== businessId) return res.status(404).json({ error: 'Not found' })

  try {
    const expires = Math.min(60 * 60 * 24, Number(req.query.expires || 3600))
    const url = await knowledgeService.generateSignedUrl(rec.storedName, expires)
    return res.json({ url })
  } catch (e) {
    console.error('[knowledge] signed url error', e)
    return res.status(500).json({ error: 'Could not generate url' })
  }
}

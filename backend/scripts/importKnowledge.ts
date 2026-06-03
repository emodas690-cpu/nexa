import fs from 'fs/promises'
import fsSync from 'fs'
import path from 'path'
import { PrismaClient } from '@prisma/client'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const prisma = new PrismaClient()

const S3_BUCKET = process.env.S3_BUCKET || ''
const S3_REGION = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1'
let s3: S3Client | null = null
if (S3_BUCKET) s3 = new S3Client({ region: S3_REGION })

async function fileExists(p: string) {
  try {
    await fs.access(p)
    return true
  } catch (e) {
    return false
  }
}

async function copyToUploads(srcPath: string, destName: string) {
  const destDir = path.join(process.cwd(), 'backend', 'uploads', 'knowledge')
  await fs.mkdir(destDir, { recursive: true })
  const destPath = path.join(destDir, destName)
  await fs.copyFile(srcPath, destPath)
  return destPath
}

async function uploadToS3(buffer: Buffer, key: string) {
  if (!s3) throw new Error('S3 not configured')
  const cmd = new PutObjectCommand({ Bucket: S3_BUCKET, Key: key, Body: buffer, ContentType: 'application/octet-stream' })
  await s3.send(cmd)
  return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${key}`
}

async function main() {
  const dataFile = path.join(process.cwd(), 'backend_data', 'knowledge.json')
  try {
    await fs.access(dataFile)
  } catch (e) {
    console.log('No legacy knowledge file found at', dataFile)
    process.exit(0)
  }

  const txt = await fs.readFile(dataFile, 'utf-8')
  const parsed = JSON.parse(txt)
  const items = parsed.items || []

  for (const item of items) {
    try {
      const storedNameCandidate = item.storedFileName || item.storedName || item.stored || item.stored_file || null

      // ensure we don't duplicate
      const exists = await prisma.knowledgeDocument.findFirst({ where: { title: item.title, fileName: item.fileName } })
      if (exists) {
        console.log('Skipping existing', item.title)
        continue
      }

      let storedName = storedNameCandidate || (`migrated-${Date.now()}-${Math.floor(Math.random()*10000)}${path.extname(item.fileName||'')}`)
      let url: string | null = item.url || null

      // attempt to find the physical file in several legacy locations
      const candidates = [
        path.join(process.cwd(), 'backend_data', 'uploads', storedName),
        path.join(process.cwd(), 'backend_data', storedName),
        path.join(process.cwd(), 'uploads', 'knowledge', storedName),
        path.join(process.cwd(), 'backend', 'uploads', 'knowledge', storedName),
        path.join(process.cwd(), 'uploads', storedName)
      ]

      let foundSrc: string | null = null
      for (const c of candidates) {
        if (await fileExists(c)) {
          foundSrc = c
          break
        }
      }

      if (foundSrc) {
        console.log('Found legacy file for', item.fileName, 'at', foundSrc)
        const buf = await fs.readFile(foundSrc)
        if (s3) {
          // upload to s3
          const uploadedUrl = await uploadToS3(buf, storedName)
          url = uploadedUrl
          console.log('Uploaded to S3:', uploadedUrl)
        } else {
          const dest = await copyToUploads(foundSrc, storedName)
          url = `/uploads/knowledge/${encodeURIComponent(storedName)}`
          console.log('Copied to', dest)
        }
      } else {
        // no physical file found; keep url if present or null
        if (!url && item.url) url = item.url
      }

      await prisma.knowledgeDocument.create({
        data: {
          businessId: item.businessId || 1,
          title: item.title || item.fileName || 'Untitled',
          type: item.type || 'Manual',
          status: item.status || 'Publicado',
          fileName: item.fileName || item.originalFileName || 'file',
          storedName,
          notes: item.notes || null,
          url
        }
      })
      console.log('Imported', item.fileName || item.title)
    } catch (err) {
      console.error('Error importing item', item, err)
    }
  }

  console.log('Import complete')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.listDocuments = listDocuments;
exports.createDocument = createDocument;
exports.getDocumentById = getDocumentById;
exports.deleteDocument = deleteDocument;
exports.generateSignedUrl = generateSignedUrl;
exports.uploadsUrlFor = uploadsUrlFor;
const promises_1 = __importDefault(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const prisma_1 = require("../prisma");
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const UPLOADS_DIR = path_1.default.join(process.cwd(), 'uploads', 'knowledge');
const S3_BUCKET = process.env.S3_BUCKET || '';
const S3_REGION = process.env.AWS_REGION || process.env.S3_REGION || 'us-east-1';
let s3 = null;
if (S3_BUCKET) {
    s3 = new client_s3_1.S3Client({ region: S3_REGION });
}
async function ensureDirs() {
    await promises_1.default.mkdir(UPLOADS_DIR, { recursive: true });
}
async function listDocuments(businessId, opts) {
    const page = opts?.page ?? 1;
    const pageSize = opts?.pageSize ?? 20;
    const where = { businessId };
    if (opts?.q) {
        where.OR = [
            { title: { contains: opts.q } },
            { fileName: { contains: opts.q } }
        ];
    }
    if (opts?.type)
        where.type = opts.type;
    if (opts?.status)
        where.status = opts.status;
    const total = await prisma_1.prisma.knowledgeDocument.count({ where });
    const items = await prisma_1.prisma.knowledgeDocument.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize });
    return { items, total };
}
async function createDocument(opts) {
    await ensureDirs();
    const ext = path_1.default.extname(opts.originalFileName) || '';
    const storedName = `doc-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
    let url = null;
    if (s3) {
        // upload to S3
        const cmd = new client_s3_1.PutObjectCommand({ Bucket: S3_BUCKET, Key: storedName, Body: opts.buffer, ContentType: 'application/octet-stream' });
        await s3.send(cmd);
        url = `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${storedName}`;
    }
    else {
        const storedPath = path_1.default.join(UPLOADS_DIR, storedName);
        await promises_1.default.writeFile(storedPath, opts.buffer);
        url = `/uploads/knowledge/${encodeURIComponent(storedName)}`;
    }
    const rec = await prisma_1.prisma.knowledgeDocument.create({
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
    });
    return rec;
}
async function getDocumentById(id) {
    return prisma_1.prisma.knowledgeDocument.findUnique({ where: { id } });
}
async function deleteDocument(id) {
    const rec = await prisma_1.prisma.knowledgeDocument.findUnique({ where: { id } });
    if (!rec)
        return false;
    if (s3) {
        try {
            const cmd = new client_s3_1.DeleteObjectCommand({ Bucket: S3_BUCKET, Key: rec.storedName });
            await s3.send(cmd);
        }
        catch (e) {
            // ignore
        }
    }
    else {
        try {
            await promises_1.default.unlink(path_1.default.join(UPLOADS_DIR, rec.storedName));
        }
        catch (e) {
            // ignore
        }
    }
    await prisma_1.prisma.knowledgeDocument.delete({ where: { id } });
    return true;
}
async function generateSignedUrl(storedName, expiresSeconds = 3600) {
    if (!S3_BUCKET || !s3)
        return uploadsUrlFor(storedName);
    const cmd = new client_s3_1.GetObjectCommand({ Bucket: S3_BUCKET, Key: storedName });
    return (0, s3_request_presigner_1.getSignedUrl)(s3, cmd, { expiresIn: expiresSeconds });
}
function uploadsUrlFor(storedFileName) {
    if (S3_BUCKET)
        return `https://${S3_BUCKET}.s3.${S3_REGION}.amazonaws.com/${storedFileName}`;
    return `/uploads/knowledge/${encodeURIComponent(storedFileName)}`;
}

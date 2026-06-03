"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadMiddleware = void 0;
exports.listKnowledge = listKnowledge;
exports.uploadKnowledge = uploadKnowledge;
exports.deleteKnowledge = deleteKnowledge;
exports.getSignedUrl = getSignedUrl;
const multer_1 = __importDefault(require("multer"));
const knowledgeService = __importStar(require("../services/knowledge.service"));
// multer memory storage
const storage = multer_1.default.memoryStorage();
const upload = (0, multer_1.default)({ storage });
exports.uploadMiddleware = upload.single('file');
async function listKnowledge(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    const page = Math.max(1, Number(req.query.page || 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize || 20)));
    const q = (req.query.q || '').toString();
    const type = req.query.type ? String(req.query.type) : undefined;
    const status = req.query.status ? String(req.query.status) : undefined;
    const result = await knowledgeService.listDocuments(businessId, { page, pageSize, q, type, status });
    const mapped = result.items.map((i) => ({
        id: i.id,
        title: i.title,
        type: i.type,
        status: i.status,
        fileName: i.fileName,
        notes: i.notes,
        createdAt: i.createdAt,
        url: i.url
    }));
    return res.json({ items: mapped, total: result.total, page, pageSize });
}
async function uploadKnowledge(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    // multer has already populated req.file via middleware
    const anyReq = req;
    const file = anyReq.file;
    if (!file)
        return res.status(400).json({ error: 'Missing file' });
    const title = (req.body.title || '').toString();
    const type = (req.body.type || 'Manual').toString();
    const status = (req.body.status || 'Publicado').toString();
    const notes = (req.body.notes || '').toString();
    try {
        const rec = await knowledgeService.createDocument({
            businessId,
            title,
            type,
            status,
            notes,
            originalFileName: file.originalname,
            buffer: file.buffer
        });
        return res.status(201).json({
            id: rec.id,
            title: rec.title,
            type: rec.type,
            status: rec.status,
            fileName: rec.fileName,
            notes: rec.notes,
            createdAt: rec.createdAt,
            url: knowledgeService.uploadsUrlFor(rec.storedName)
        });
    }
    catch (e) {
        console.error('[knowledge] upload error', e);
        return res.status(500).json({ error: 'Could not save file' });
    }
}
async function deleteKnowledge(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    const id = Number(req.params.id || 0);
    if (!id)
        return res.status(400).json({ error: 'Invalid id' });
    const rec = await knowledgeService.getDocumentById(id);
    if (!rec || rec.businessId !== businessId)
        return res.status(404).json({ error: 'Not found' });
    const ok = await knowledgeService.deleteDocument(id);
    if (!ok)
        return res.status(500).json({ error: 'Could not delete' });
    return res.status(204).send();
}
async function getSignedUrl(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    const id = Number(req.params.id || 0);
    if (!id)
        return res.status(400).json({ error: 'Invalid id' });
    const rec = await knowledgeService.getDocumentById(id);
    if (!rec || rec.businessId !== businessId)
        return res.status(404).json({ error: 'Not found' });
    try {
        const expires = Math.min(60 * 60 * 24, Number(req.query.expires || 3600));
        const url = await knowledgeService.generateSignedUrl(rec.storedName, expires);
        return res.json({ url });
    }
    catch (e) {
        console.error('[knowledge] signed url error', e);
        return res.status(500).json({ error: 'Could not generate url' });
    }
}

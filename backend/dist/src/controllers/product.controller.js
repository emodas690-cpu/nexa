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
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProducts = listProducts;
exports.createProduct = createProduct;
exports.getProduct = getProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const zod_1 = require("zod");
const productService = __importStar(require("../services/product.service"));
const logger_service_1 = require("../services/logger.service");
const productIdSchema = zod_1.z.object({
    id: zod_1.z.preprocess((value) => Number(value), zod_1.z.number().int().positive())
});
const productCreateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    sku: zod_1.z.string().optional(),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), zod_1.z.number().nonnegative()),
    inventory: zod_1.z.preprocess((value) => (typeof value === 'string' ? Number(value) : value), zod_1.z.number().int().nonnegative()),
    categoryId: zod_1.z.preprocess((value) => {
        if (value === undefined || value === null || value === '') {
            return undefined;
        }
        return Number(value);
    }, zod_1.z.number().int().positive().optional())
});
const productUpdateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    sku: zod_1.z.string().optional(),
    description: zod_1.z.string().optional().nullable(),
    price: zod_1.z.preprocess((value) => {
        if (value === undefined || value === null || value === '') {
            return undefined;
        }
        return typeof value === 'string' ? Number(value) : value;
    }, zod_1.z.number().nonnegative().optional()),
    inventory: zod_1.z.preprocess((value) => {
        if (value === undefined || value === null || value === '') {
            return undefined;
        }
        return typeof value === 'string' ? Number(value) : value;
    }, zod_1.z.number().int().nonnegative().optional()),
    categoryId: zod_1.z.preprocess((value) => {
        if (value === undefined || value === '') {
            return undefined;
        }
        if (value === null) {
            return null;
        }
        return Number(value);
    }, zod_1.z.union([zod_1.z.number().int().positive(), zod_1.z.null()]).optional())
});
async function listProducts(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('product.list.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        (0, logger_service_1.logInfo)('product.list.request', { businessId });
        const products = await productService.listProducts(businessId);
        (0, logger_service_1.logInfo)('product.list.success', { businessId, count: products.length });
        return res.json(products);
    }
    catch (err) {
        (0, logger_service_1.logError)('product.list.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function createProduct(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('product.create.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parseResult = productCreateSchema.safeParse(req.body);
    if (!parseResult.success) {
        (0, logger_service_1.logError)('product.create.invalid_payload', { businessId, body: req.body });
        return res.status(400).json({ error: parseResult.error.flatten() });
    }
    try {
        const product = await productService.createProduct(parseResult.data, businessId);
        if (!product) {
            (0, logger_service_1.logError)('product.create.invalid_category', { businessId, categoryId: parseResult.data.categoryId });
            return res.status(400).json({ error: 'Category does not exist or is not part of your business' });
        }
        (0, logger_service_1.logInfo)('product.create.success', { businessId, productId: product.id });
        return res.status(201).json(product);
    }
    catch (err) {
        (0, logger_service_1.logError)('product.create.failed', { error: err.message, stack: err.stack, businessId });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function getProduct(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('product.get.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = productIdSchema.safeParse(req.params);
    if (!parsed.success) {
        (0, logger_service_1.logError)('product.get.invalid_params', { businessId, params: req.params });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
        const product = await productService.getProductById(parsed.data.id, businessId);
        if (!product) {
            (0, logger_service_1.logInfo)('product.get.not_found', { businessId, productId: parsed.data.id });
            return res.status(404).json({ error: 'Product not found' });
        }
        (0, logger_service_1.logInfo)('product.get.success', { businessId, productId: parsed.data.id });
        return res.json(product);
    }
    catch (err) {
        (0, logger_service_1.logError)('product.get.failed', { error: err.message, stack: err.stack, businessId, productId: parsed.data.id });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function updateProduct(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('product.update.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const idParse = productIdSchema.safeParse(req.params);
    if (!idParse.success) {
        (0, logger_service_1.logError)('product.update.invalid_params', { businessId, params: req.params });
        return res.status(400).json({ error: idParse.error.flatten() });
    }
    const bodyParse = productUpdateSchema.safeParse(req.body);
    if (!bodyParse.success) {
        (0, logger_service_1.logError)('product.update.invalid_payload', { businessId, productId: idParse.data.id, body: req.body });
        return res.status(400).json({ error: bodyParse.error.flatten() });
    }
    try {
        const product = await productService.updateProduct(idParse.data.id, bodyParse.data, businessId);
        if (!product) {
            (0, logger_service_1.logInfo)('product.update.not_found', { businessId, productId: idParse.data.id });
            return res.status(404).json({ error: 'Product not found or invalid category/business scope' });
        }
        (0, logger_service_1.logInfo)('product.update.success', { businessId, productId: idParse.data.id });
        return res.json(product);
    }
    catch (err) {
        (0, logger_service_1.logError)('product.update.failed', { error: err.message, stack: err.stack, businessId, productId: idParse.data.id });
        return res.status(500).json({ error: 'Internal server error' });
    }
}
async function deleteProduct(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        (0, logger_service_1.logError)('product.delete.unauthorized');
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = productIdSchema.safeParse(req.params);
    if (!parsed.success) {
        (0, logger_service_1.logError)('product.delete.invalid_params', { businessId, params: req.params });
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
        const product = await productService.deleteProduct(parsed.data.id, businessId);
        if (!product) {
            (0, logger_service_1.logInfo)('product.delete.not_found', { businessId, productId: parsed.data.id });
            return res.status(404).json({ error: 'Product not found' });
        }
        (0, logger_service_1.logInfo)('product.delete.success', { businessId, productId: parsed.data.id });
        return res.status(204).send();
    }
    catch (err) {
        (0, logger_service_1.logError)('product.delete.failed', { error: err.message, stack: err.stack, businessId, productId: parsed.data.id });
        return res.status(500).json({ error: 'Internal server error' });
    }
}

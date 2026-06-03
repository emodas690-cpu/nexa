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
exports.listCategories = listCategories;
exports.createCategory = createCategory;
exports.getCategory = getCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const zod_1 = require("zod");
const categoryService = __importStar(require("../services/category.service"));
const categoryIdSchema = zod_1.z.object({
    id: zod_1.z.preprocess((value) => Number(value), zod_1.z.number().int().positive())
});
const createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1),
    description: zod_1.z.string().optional().nullable()
});
const updateCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(1).optional(),
    description: zod_1.z.string().optional().nullable()
});
async function listCategories(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const categories = await categoryService.listCategories(businessId);
    return res.json(categories);
}
async function createCategory(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parseResult = createCategorySchema.safeParse(req.body);
    if (!parseResult.success) {
        return res.status(400).json({ error: parseResult.error.flatten() });
    }
    const category = await categoryService.createCategory(parseResult.data, businessId);
    return res.status(201).json(category);
}
async function getCategory(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = categoryIdSchema.safeParse(req.params);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const category = await categoryService.getCategoryById(parsed.data.id, businessId);
    if (!category) {
        return res.status(404).json({ error: 'Category not found' });
    }
    return res.json(category);
}
async function updateCategory(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const idParse = categoryIdSchema.safeParse(req.params);
    if (!idParse.success) {
        return res.status(400).json({ error: idParse.error.flatten() });
    }
    const bodyParse = updateCategorySchema.safeParse(req.body);
    if (!bodyParse.success) {
        return res.status(400).json({ error: bodyParse.error.flatten() });
    }
    const category = await categoryService.updateCategory(idParse.data.id, bodyParse.data, businessId);
    if (!category) {
        return res.status(404).json({ error: 'Category not found or invalid business scope' });
    }
    return res.json(category);
}
async function deleteCategory(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const parsed = categoryIdSchema.safeParse(req.params);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.flatten() });
    }
    const category = await categoryService.deleteCategory(parsed.data.id, businessId);
    if (!category) {
        return res.status(404).json({ error: 'Category not found or invalid business scope' });
    }
    return res.status(204).send();
}

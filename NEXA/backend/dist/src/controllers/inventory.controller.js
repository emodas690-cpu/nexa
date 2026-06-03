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
exports.listMovements = listMovements;
exports.createMovement = createMovement;
const zod_1 = require("zod");
const inventoryService = __importStar(require("../services/inventory.service"));
const createSchema = zod_1.z.object({
    productId: zod_1.z.preprocess((v) => Number(v), zod_1.z.number().int().positive()),
    change: zod_1.z.preprocess((v) => Number(v), zod_1.z.number().int()),
    reason: zod_1.z.string().optional().nullable()
});
async function listMovements(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    const data = await inventoryService.listMovements(businessId);
    return res.json(data);
}
async function createMovement(req, res) {
    const businessId = req.businessId;
    if (!businessId)
        return res.status(401).json({ error: 'Unauthorized' });
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: parsed.error.flatten() });
    const result = await inventoryService.createMovement(parsed.data, businessId);
    if (result.error) {
        return res.status(400).json({ error: result.error });
    }
    return res.status(201).json(result);
}

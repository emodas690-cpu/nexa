"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = require("../prisma");
async function authenticate(req, res, next) {
    const authorization = req.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) {
        return res.status(401).json({ error: 'Missing authorization token' });
    }
    const secret = process.env.JWT_SECRET || 'supersecret_nexa_jwt';
    try {
        const payload = jsonwebtoken_1.default.verify(token, secret);
        if (!payload || !payload.sub) {
            return res.status(401).json({ error: 'Invalid token' });
        }
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: payload.sub }
        });
        if (!user) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        req.userId = user.id;
        req.businessId = user.businessId;
        return next();
    }
    catch (error) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_middleware_1 = require("./middleware/auth.middleware");
const prisma_1 = require("./prisma");
const logger_service_1 = require("./services/logger.service");
const authRouter = (0, express_1.Router)();
exports.authRouter = authRouter;
const publicLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' }
});
const authenticatedLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again later.' }
});
function signToken(userId) {
    const secret = process.env.JWT_SECRET || 'supersecret_nexa_jwt';
    return jsonwebtoken_1.default.sign({ sub: userId }, secret, { expiresIn: '7d' });
}
authRouter.post('/register', publicLimiter, async (req, res) => {
    const { businessName, email, password } = req.body;
    if (!businessName || !email || !password) {
        (0, logger_service_1.logError)('auth.register.invalid_payload', { body: req.body });
        return res.status(400).json({ error: 'businessName, email and password are required' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    (0, logger_service_1.logInfo)('auth.register.request', { email: normalizedEmail, businessName });
    try {
        const existingUser = await prisma_1.prisma.user.findUnique({
            where: { email: normalizedEmail }
        });
        if (existingUser) {
            (0, logger_service_1.logInfo)('auth.register.email_in_use', { email: normalizedEmail });
            return res.status(409).json({ error: 'Email already in use' });
        }
        const business = await prisma_1.prisma.business.create({
            data: {
                name: businessName
            }
        });
        const hashedPassword = await bcryptjs_1.default.hash(password, 10);
        const user = await prisma_1.prisma.user.create({
            data: {
                email: normalizedEmail,
                password: hashedPassword,
                businessId: business.id
            }
        });
        const token = signToken(user.id);
        (0, logger_service_1.logInfo)('auth.register.success', { userId: user.id, businessId: business.id });
        return res.status(201).json({
            token,
            user: {
                id: user.id,
                email: user.email,
                businessId: user.businessId,
                role: user.role,
                business: {
                    id: business.id,
                    name: business.name,
                    publicId: business.publicId
                }
            }
        });
    }
    catch (err) {
        (0, logger_service_1.logError)('auth.register.failed', { error: err.message, stack: err.stack });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
authRouter.post('/login', publicLimiter, async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        (0, logger_service_1.logError)('auth.login.invalid_payload', { body: req.body });
        return res.status(400).json({ error: 'email and password are required' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    (0, logger_service_1.logInfo)('auth.login.request', { email: normalizedEmail });
    try {
        const user = await prisma_1.prisma.user.findUnique({
            where: { email: normalizedEmail },
            include: { business: true }
        });
        if (!user) {
            (0, logger_service_1.logInfo)('auth.login.failed', { email: normalizedEmail, reason: 'invalid_credentials' });
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const passwordMatches = await bcryptjs_1.default.compare(password, user.password);
        if (!passwordMatches) {
            (0, logger_service_1.logInfo)('auth.login.failed', { email: normalizedEmail, userId: user.id, reason: 'invalid_credentials' });
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const token = signToken(user.id);
        (0, logger_service_1.logInfo)('auth.login.success', { userId: user.id, businessId: user.business.id });
        return res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                business: {
                    id: user.business.id,
                    name: user.business.name,
                    publicId: user.business.publicId
                }
            }
        });
    }
    catch (err) {
        (0, logger_service_1.logError)('auth.login.failed', { error: err.message, stack: err.stack });
        return res.status(500).json({ error: 'Internal server error' });
    }
});
authRouter.get('/me', authenticatedLimiter, auth_middleware_1.authenticate, async (req, res) => {
    const userId = req.userId;
    if (!userId) {
        (0, logger_service_1.logError)('auth.me.unauthorized', { authRequest: true });
        return res.status(401).json({ error: 'Unauthorized' });
    }
    try {
        const user = await prisma_1.prisma.user.findUnique({
            where: { id: userId },
            include: { business: true }
        });
        if (!user) {
            (0, logger_service_1.logError)('auth.me.user_not_found', { userId });
            return res.status(404).json({ error: 'User not found' });
        }
        (0, logger_service_1.logInfo)('auth.me.success', { userId, businessId: user.business.id });
        return res.json({
            id: user.id,
            email: user.email,
            role: user.role,
            business: {
                id: user.business.id,
                name: user.business.name,
                publicId: user.business.publicId
            }
        });
    }
    catch (err) {
        (0, logger_service_1.logError)('auth.me.failed', { error: err.message, stack: err.stack, userId });
        return res.status(500).json({ error: 'Internal server error' });
    }
});

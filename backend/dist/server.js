"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const helmet_1 = __importDefault(require("helmet"));
const compression_1 = __importDefault(require("compression"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const logger_service_1 = require("./src/services/logger.service");
const auth_controller_1 = require("./src/auth.controller");
const category_routes_1 = require("./src/routes/category.routes");
const product_routes_1 = require("./src/routes/product.routes");
const inventory_routes_1 = require("./src/routes/inventory.routes");
const widget_routes_1 = require("./src/routes/widget.routes");
const analytics_routes_1 = require("./src/routes/analytics.routes");
const business_routes_1 = require("./src/routes/business.routes");
const conversation_routes_1 = require("./src/routes/conversation.routes");
const knowledge_routes_1 = require("./src/routes/knowledge.routes");
const ai_agent_routes_1 = require("./src/routes/ai-agent.routes");
const auth_middleware_1 = require("./src/middleware/auth.middleware");
const backup_1 = require("./src/backup");
const path_1 = __importDefault(require("path"));
dotenv_1.default.config();
const app = (0, express_1.default)();
exports.app = app;
app.set('trust proxy', process.env.TRUST_PROXY === 'true' || process.env.NODE_ENV === 'production');
app.use((0, helmet_1.default)());
app.use((0, compression_1.default)());
// Allow frontend origin and cookies for authenticated requests
// Support multiple origins via comma-separated FRONTEND_ORIGIN
const rawOrigins = process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:5174';
const allowedOrigins = rawOrigins.split(',').map((s) => s.trim()).filter(Boolean);
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
    optionsSuccessStatus: 200
}));
app.use(express_1.default.json());
app.use((req, res, next) => {
    const startTime = Date.now();
    res.on('finish', () => (0, logger_service_1.logRequest)(req, res, startTime));
    next();
});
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
app.use('/api/auth', auth_controller_1.authRouter);
app.use('/api/products', authenticatedLimiter, product_routes_1.productRouter);
app.use('/api/categories', authenticatedLimiter, category_routes_1.categoryRouter);
app.use('/api/inventory', authenticatedLimiter, inventory_routes_1.inventoryRouter);
app.use('/api/widget', widget_routes_1.widgetRouter);
app.use('/api/analytics', authenticatedLimiter, analytics_routes_1.analyticsRouter);
app.use('/api/business', authenticatedLimiter, business_routes_1.businessRouter);
app.use('/api/ai-agent', authenticatedLimiter, ai_agent_routes_1.aiAgentRouter);
app.use('/api/conversations', authenticatedLimiter, conversation_routes_1.conversationRouter);
app.use('/api/knowledge', authenticatedLimiter, knowledge_routes_1.knowledgeRouter);
app.post('/admin/backup', authenticatedLimiter, auth_middleware_1.authenticate, (req, res) => {
    try {
        const backupPath = (0, backup_1.performBackup)();
        (0, logger_service_1.logInfo)('admin.backup.manual', {
            userId: req.userId,
            businessId: req.businessId,
            backupPath
        });
        return res.json({ message: 'Manual backup created', backupPath });
    }
    catch (error) {
        (0, logger_service_1.logError)('admin.backup.failed', {
            error: error.message,
            stack: error.stack,
            userId: req.userId,
            businessId: req.businessId
        });
        return res.status(500).json({ error: 'Failed to create backup' });
    }
});
app.get('/admin/backups', authenticatedLimiter, auth_middleware_1.authenticate, (_req, res) => {
    try {
        const backups = (0, backup_1.listBackups)();
        return res.json({ backups });
    }
    catch (error) {
        (0, logger_service_1.logError)('admin.backup.list.failed', {
            error: error.message,
            stack: error.stack
        });
        return res.status(500).json({ error: 'Failed to list backups' });
    }
});
// serve uploaded files
const uploadsPath = path_1.default.join(process.cwd(), 'uploads');
app.use('/uploads', express_1.default.static(uploadsPath));
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', message: 'NEXA backend is running' });
});
app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
const port = Number(process.env.PORT || 4000);
if (require.main === module) {
    app.listen(port, () => {
        console.log(`NEXA backend listening on http://localhost:${port}`);
    });
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.widgetRouter = void 0;
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_middleware_1 = require("../middleware/auth.middleware");
const widget_controller_1 = require("../controllers/widget.controller");
const widgetRouter = (0, express_1.Router)();
exports.widgetRouter = widgetRouter;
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
// Public endpoint for widget configuration and messages
widgetRouter.get('/config/:businessPublicId', publicLimiter, widget_controller_1.getWidgetConfig);
widgetRouter.post('/messages', publicLimiter, widget_controller_1.handleMessage);
// Protected endpoints for admin dashboard to manage widget settings
widgetRouter.get('/config', authenticatedLimiter, auth_middleware_1.authenticate, widget_controller_1.getWidgetConfigForBusiness);
widgetRouter.put('/config', authenticatedLimiter, auth_middleware_1.authenticate, widget_controller_1.updateWidgetConfigForBusiness);

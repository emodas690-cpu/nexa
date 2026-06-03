"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAnalyticsDashboard = getAnalyticsDashboard;
exports.getAnalyticsQuestions = getAnalyticsQuestions;
exports.getAnalyticsProducts = getAnalyticsProducts;
const analytics_service_1 = require("../services/analytics.service");
async function getAnalyticsDashboard(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const metrics = await (0, analytics_service_1.getDashboardAnalytics)(businessId);
    return res.json(metrics);
}
async function getAnalyticsQuestions(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const questions = await (0, analytics_service_1.getRecentVisitorQuestions)(businessId);
    return res.json({ questions });
}
async function getAnalyticsProducts(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const products = await (0, analytics_service_1.getProductMentionMetrics)(businessId);
    return res.json(products);
}

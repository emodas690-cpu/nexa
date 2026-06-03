import { get } from '../apiClient';
export function getDashboard() {
    return get('/analytics/dashboard');
}
export function getAnalyticsQuestions() {
    return get('/analytics/questions');
}
export function getAnalyticsProducts() {
    return get('/analytics/products');
}
//# sourceMappingURL=analyticsService.js.map
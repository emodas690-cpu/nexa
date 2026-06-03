import { get, put } from '../apiClient';
export function getBusiness() {
    return get('/business');
}
export function updateBusiness(payload) {
    return put('/business', payload);
}
//# sourceMappingURL=businessService.js.map
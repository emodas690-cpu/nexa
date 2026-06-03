import { get, post } from '../apiClient';
export function getMovements() {
    return get('/inventory/movements');
}
export function createMovement(payload) {
    return post('/inventory/movements', payload);
}
//# sourceMappingURL=stockMovementsService.js.map
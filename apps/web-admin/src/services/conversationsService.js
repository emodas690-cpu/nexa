import { get } from '../apiClient';
export function getConversations(page = 1, limit = 10) {
    return get(`/conversations?page=${page}&limit=${limit}`);
}
//# sourceMappingURL=conversationsService.js.map
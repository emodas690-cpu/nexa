import { del, get, post, put } from '../apiClient';
export function getCategories(params) {
    const query = new URLSearchParams();
    if (params === null || params === void 0 ? void 0 : params.q)
        query.set('q', params.q);
    const path = query.toString() ? `/categories?${query.toString()}` : '/categories';
    return get(path);
}
export function createCategory(payload) {
    return post('/categories', payload);
}
export function updateCategory(id, payload) {
    return put(`/categories/${id}`, payload);
}
export function deleteCategory(id) {
    return del(`/categories/${id}`);
}
//# sourceMappingURL=categoriesService.js.map
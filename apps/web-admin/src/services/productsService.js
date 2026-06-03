import { del, get, post, put } from '../apiClient';
export function getProducts(params) {
    const query = new URLSearchParams();
    if (params === null || params === void 0 ? void 0 : params.q)
        query.set('q', params.q);
    if (params === null || params === void 0 ? void 0 : params.categoryId)
        query.set('categoryId', String(params.categoryId));
    const path = query.toString() ? `/products?${query.toString()}` : '/products';
    return get(path);
}
export function createProduct(product) {
    return post('/products', product);
}
export function updateProduct(id, product) {
    return put(`/products/${id}`, product);
}
export function deleteProduct(id) {
    return del(`/products/${id}`);
}
export function sellProduct(id, quantity = 1) {
    return post(`/products/${id}/sell`, { quantity });
}
export async function uploadProductImage(id, file) {
    const fd = new FormData();
    fd.append('image', file);
    const resp = await fetch(`/api/products/${id}/image`, { method: 'POST', body: fd });
    if (!resp.ok)
        throw new Error('Upload failed');
    return resp.json();
}

export async function getProductBarcode(id) {
    const resp = await fetch(`/api/products/${id}/barcode`);
    if (!resp.ok)
        throw new Error('Failed to get barcode');
    return resp.blob();
}
//# sourceMappingURL=productsService.js.map
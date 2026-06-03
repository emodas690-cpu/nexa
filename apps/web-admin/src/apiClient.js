import { computed, ref } from 'vue';
export const API_BASE_URL = 'http://localhost:4001/api';
const TOKEN_KEY = 'nexa_auth_token';
const loadingCount = ref(0);
let errorHandler = null;
export const isLoading = computed(() => loadingCount.value > 0);
export function setApiErrorHandler(handler) {
    errorHandler = handler;
}
function beginRequest() {
    loadingCount.value += 1;
}
function finishRequest() {
    loadingCount.value = Math.max(0, loadingCount.value - 1);
}
function handleApiError(status, path, message) {
    const error = { status, path, message };
    if (status === 401) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/login';
    }
    if (status === 500) {
        errorHandler?.(error);
    }
    throw new Error(`API error ${status}: ${message}`);
}
async function fetchJson(path, init = {}) {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers = new Headers(init.headers);
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }
    if (!headers.has('Accept')) {
        headers.set('Accept', 'application/json');
    }
    beginRequest();
    try {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            credentials: 'include',
            ...init,
            headers
        });
        if (!response.ok) {
            const text = await response.text();
            return handleApiError(response.status, path, text || response.statusText);
        }
        return response.json();
    }
    catch (error) {
        const message = error instanceof Error ? error.message : 'Error de red';
        errorHandler?.({ status: 0, path, message });
        throw error;
    }
    finally {
        finishRequest();
    }
}
export function get(path) {
    return fetchJson(path, { method: 'GET' });
}
export function post(path, body) {
    return fetchJson(path, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
}
export function put(path, body) {
    return fetchJson(path, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });
}
export function del(path) {
    return fetchJson(path, { method: 'DELETE' });
}
//# sourceMappingURL=apiClient.js.map
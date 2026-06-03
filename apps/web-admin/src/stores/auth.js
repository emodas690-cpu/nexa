import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
const STORAGE_KEY = 'nexa_auth_token';
function createLocalUser(email) {
    return {
        id: 1,
        name: 'Admin',
        email: email || 'demo@nexa.com',
        role: 'Admin',
        business: {
            id: 1,
            name: 'NEXA Demo'
        }
    };
}
export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem(STORAGE_KEY) || '');
    const user = ref(null);
    const isAuthenticated = computed(() => Boolean(token.value));
    const role = computed(() => user.value?.role ?? 'Viewer');
    function setToken(value, persist = true) {
        if (!value) {
            token.value = '';
            localStorage.removeItem(STORAGE_KEY);
            return;
        }
        token.value = value;
        if (persist) {
            localStorage.setItem(STORAGE_KEY, value);
        }
    }
    async function fetchMe() {
        if (!token.value) {
            user.value = null;
            return null;
        }
        if (token.value === 'local-demo-token') {
            user.value = createLocalUser('demo@nexa.com');
            return user.value;
        }
        setToken(null);
        user.value = null;
        return null;
    }
    async function login(email, password, remember = true) {
        const localUser = createLocalUser(email);
        user.value = localUser;
        setToken('local-demo-token', remember);
        return true;
    }
    function logout() {
        user.value = null;
        setToken(null);
    }
    return {
        token,
        user,
        isAuthenticated,
        role,
        login,
        logout,
        fetchMe
    };
});
//# sourceMappingURL=auth.js.map
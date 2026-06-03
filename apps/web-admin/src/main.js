import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { useAuthStore } from './stores/auth';
import router from './router';
import App from './App.vue';
import './styles/main.css';
const app = createApp(App);
const pinia = createPinia();
app.use(pinia);
app.use(router);
const authStore = useAuthStore(pinia);
void authStore.fetchMe().finally(() => {
    app.mount('#app');
});
//# sourceMappingURL=main.js.map
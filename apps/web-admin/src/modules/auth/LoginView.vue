<template>
  <div class="auth-shell">
    <section class="login-card glass-panel">
      <div class="login-card__hero">
        <span class="brand-badge">NEXA</span>
        <h1 class="login-title">Bienvenido de nuevo</h1>
        <p class="login-subtitle">Ingresa a tu cuenta para administrar inventario, conversaciones y el agente IA.</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="field">
          <label for="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            class="glass-input"
            v-model="email"
            placeholder="tucorreo@empresa.com"
            required
          />
        </div>

        <div class="field">
          <label for="password">Contraseña</label>
          <input
            id="password"
            type="password"
            class="glass-input"
            v-model="password"
            placeholder="********"
            required
          />
        </div>

        <div class="login-meta">
          <label class="remember-label">
            <input type="checkbox" v-model="remember" />
            Recordarme
          </label>
          <a class="text-link" href="#">¿Olvidaste tu contraseña?</a>
        </div>

        <button class="primary-button" type="submit" :disabled="loading">
          <span v-if="loading">Ingresando...</span>
          <span v-else>Entrar a NEXA</span>
        </button>
        <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>
      </form>

      <div class="alt-login">
        <p>O continúa con</p>
        <div class="alt-actions">
          <button class="secondary-button" type="button">Google</button>
          <button class="secondary-button" type="button">GitHub</button>
        </div>
        <p class="register-text">¿No tienes cuenta? <router-link class="text-link" to="/register">Regístrate</router-link></p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const email = ref('')
const password = ref('')
const remember = ref(true)
const errorMessage = ref('')
const loading = ref(false)

async function handleLogin() {
  errorMessage.value = ''
  loading.value = true

  try {
    await authStore.login(email.value, password.value, remember.value)
    await router.push({ name: 'Dashboard' })
  } catch (error: any) {
    errorMessage.value = (error && error.message) || 'Error al iniciar sesión'
  } finally {
    loading.value = false
  }
}
</script>

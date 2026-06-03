<template>
  <div class="login-shell">
    <section class="login-card" aria-label="Register card">
      <div class="login-card__hero">
        <span class="brand-badge">NEXA</span>
        <h1 class="login-title">Crea tu cuenta</h1>
        <p class="login-subtitle">Registra tu negocio y empieza a gestionar inventario, conversaciones y el agente IA.</p>
      </div>

      <form class="login-form" @submit.prevent="handleRegister">
        <div class="field">
          <label for="business">Nombre del negocio</label>
          <input
            id="business"
            type="text"
            v-model="businessName"
            placeholder="Nombre del negocio"
            required
          />
        </div>

        <div class="field">
          <label for="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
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
            v-model="password"
            placeholder="********"
            required
          />
        </div>

        <button class="login-button" type="submit" :disabled="loading">
          <span v-if="loading">Creando cuenta...</span>
          <span v-else>Crear cuenta</span>
        </button>
        <p v-if="errorMessage" class="form-error">{{ errorMessage }}</p>
      </form>

      <div class="alt-login">
        <p>¿Ya tienes cuenta?</p>
        <router-link class="alt-button" to="/login">Iniciar sesión</router-link>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import * as authService from '../services/authService'

const router = useRouter()
const authStore = useAuthStore()
const businessName = ref('')
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function handleRegister() {
  errorMessage.value = ''
  loading.value = true

  try {
    const payload = await authService.register(businessName.value, email.value, password.value)
    authStore.setToken(payload.token, true)
    authStore.user = payload.user
    router.push({ name: 'Dashboard' })
  } catch (error: any) {
    errorMessage.value = (error && error.message) || 'Error al crear la cuenta'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center px-4 py-10 bg-app">
    <section class="glass-card w-full max-w-md p-8">
      <div class="mb-8 space-y-3">
        <span class="inline-flex items-center rounded-full bg-[#4F46E5]/15 px-4 py-2 text-sm font-semibold text-[#c7d2fe]">NEXA</span>
        <h1 class="text-4xl font-extrabold text-white">Bienvenido a NEXA</h1>
        <p class="text-slate-300">Ingreso simulado para acceder al dashboard sin backend.</p>
      </div>

      <form class="space-y-6" @submit.prevent="handleLogin">
        <div class="space-y-2">
          <label for="email" class="text-sm font-medium text-slate-300">Correo electrónico</label>
          <div class="relative">
            <Mail class="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#60a5fa]" />
            <input
              id="email"
              type="email"
              v-model="email"
              class="glass-input pl-12"
              placeholder="demo@nexa.com"
              required
            />
          </div>
        </div>

        <div class="space-y-2">
          <label for="password" class="text-sm font-medium text-slate-300">Contraseña</label>
          <div class="relative">
            <Lock class="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#60a5fa]" />
            <input
              id="password"
              type="password"
              v-model="password"
              class="glass-input pl-12"
              placeholder="********"
              required
            />
          </div>
        </div>

        <button class="glass-button flex w-full items-center justify-center gap-2" type="submit" :disabled="loading">
          <LogIn class="h-5 w-5" />
          <span>{{ loading ? 'Ingresando...' : 'Entrar a NEXA' }}</span>
        </button>
      </form>

      <div class="mt-8 border-t border-white/10 pt-6 text-slate-400">
        <p class="text-sm">Al usar el login de demostración, se guarda un usuario ficticio en Pinia.</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth.ts'
import { Mail, Lock, LogIn } from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const email = ref('demo@nexa.com')
const password = ref('demo1234')
const loading = ref(false)

async function handleLogin() {
  loading.value = true
  await authStore.login(email.value, password.value, true)
  await router.push({ name: 'Dashboard' })
  loading.value = false
}
</script>

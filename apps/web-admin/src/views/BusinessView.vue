<template>
  <div class="settings-shell">
    <div class="settings-header">
      <div>
        <p class="eyebrow">Configuración</p>
        <h1>Datos del negocio</h1>
        <p class="subtitle">Edita la información básica de tu negocio.</p>
      </div>
    </div>

    <section class="settings-card">
      <form @submit.prevent="saveBusiness">
        <div class="form-row">
          <div class="form-field">
            <label for="name">Nombre del negocio</label>
            <input id="name" v-model="form.name" type="text" required />
          </div>
          <div class="form-field">
            <label for="email">Email</label>
            <input id="email" v-model="form.email" type="email" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="phone">Teléfono</label>
            <input id="phone" v-model="form.phone" type="tel" />
          </div>
          <div class="form-field">
            <label for="currency">Moneda</label>
            <input id="currency" v-model="form.currency" type="text" placeholder="Ej: USD, EUR, MXN" />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field">
            <label for="hours">Horario de atención</label>
            <input
              id="hours"
              v-model="form.hours"
              type="text"
              placeholder="Ej: Lun - Vie: 9:00 - 18:00"
            />
          </div>
        </div>

        <div class="form-row">
          <div class="form-field full-width">
            <label for="address">Dirección</label>
            <input id="address" v-model="form.address" type="text" />
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="primary-button">Guardar cambios</button>
        </div>

        <p class="save-feedback success" v-if="saved">Configuración guardada correctamente.</p>
        <p class="save-feedback error" v-if="saveError">Error: {{ saveError }}</p>
      </form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { getBusiness, updateBusiness, BusinessUpdateInput } from '../services/businessService'

const authStore = useAuthStore()
const saved = ref(false)
const saveError = ref('')

const form = reactive<BusinessUpdateInput>({
  name: '',
  email: '',
  phone: '',
  address: '',
  hours: '',
  currency: ''
})

async function loadBusiness() {
  try {
    const business = await getBusiness()
    form.name = business.name || ''
    form.email = business.email || ''
    form.phone = business.phone || ''
    form.address = business.address || ''
    form.hours = business.hours || ''
    form.currency = business.currency || ''
  } catch (error: any) {
    console.error('Error loading business:', error)
    saveError.value = 'No se pudo cargar los datos del negocio.'
  }
}

async function saveBusiness() {
  saveError.value = ''
  saved.value = false

  try {
    const updated = await updateBusiness({
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      hours: form.hours,
      currency: form.currency
    })

    if (authStore.user) {
      authStore.user.business.name = updated.name
    }

    saved.value = true
    setTimeout(() => {
      saved.value = false
    }, 2000)
  } catch (error: any) {
    saveError.value = error.message || 'No se pudo guardar la información.'
  }
}

onMounted(loadBusiness)
</script>

<style scoped>
.settings-shell {
  display: grid;
  gap: 1.5rem;
}

.settings-header {
  display: grid;
  gap: 0.5rem;
}

.eyebrow {
  margin: 0;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  font-size: 0.82rem;
}

h1 {
  margin: 0;
  color: #f8fafc;
  font-size: 2rem;
}

.subtitle {
  margin: 0;
  color: #cbd5e1;
}

.settings-card {
  padding: 1.5rem;
  border-radius: 1.25rem;
  background: #111827;
  border: 1px solid #1f2937;
}

.form-row {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr 1fr;
  margin-bottom: 1rem;
}

.form-row.full-width {
  grid-template-columns: 1fr;
}

.form-field {
  display: grid;
  gap: 0.5rem;
}

.form-field.full-width {
  grid-column: 1 / -1;
}

.form-field label {
  color: #e2e8f0;
  font-size: 0.95rem;
  font-weight: 600;
}

.form-field input,
.form-field textarea {
  padding: 0.75rem 1rem;
  border-radius: 0.75rem;
  border: 1px solid #1f2937;
  background: #0f172a;
  color: #f8fafc;
  font-size: 0.95rem;
}

.form-field input::placeholder {
  color: #64748b;
}

.form-actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

.primary-button {
  padding: 0.9rem 1.35rem;
  border-radius: 9999px;
  background: #4338ca;
  color: #ffffff;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.primary-button:hover {
  background: #3730a3;
}

.save-feedback {
  margin-top: 1rem;
  padding: 1rem;
  border-radius: 0.75rem;
  font-weight: 600;
}

.save-feedback.success {
  background: rgba(34, 197, 94, 0.15);
  color: #a7f3d0;
}

.save-feedback.error {
  background: rgba(239, 68, 68, 0.15);
  color: #fca5a5;
}
</style>

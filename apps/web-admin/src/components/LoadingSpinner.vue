<template>
  <div class="spinner-overlay" role="status" aria-live="polite">
    <div class="spinner" />
    <p v-if="message" class="spinner-message">{{ message }}</p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ message?: string }>()
</script>

<style scoped>
.spinner-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  min-height: 160px;
  padding: 1.5rem;
  background: rgba(15, 23, 42, 0.92);
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 1rem;
  color: #e2e8f0;
}

.spinner {
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  border: 4px solid rgba(148, 163, 184, 0.4);
  border-top-color: #6366f1;
  animation: spin 1s linear infinite;
}

.spinner-message {
  margin: 0;
  color: #cbd5e1;
  font-size: 0.95rem;
  text-align: center;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

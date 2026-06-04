<template>
  <div class="conversations-shell">
    <div class="conversations-header">
      <div>
        <p class="eyebrow">Conversaciones</p>
        <h1>Historial de interacciones</h1>
      </div>
      <p class="subtitle">Revisa las conversaciones de visitantes, su estado y visualiza el intercambio completo.</p>
    </div>

    <div class="conversations-card">
      <table class="conversations-table">
        <thead>
          <tr>
            <th>Visitante</th>
            <th>Estado</th>
            <th>Requiere asesor</th>
            <th>Fecha</th>
            <th>Acción</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="conversations.length === 0">
            <td colspan="5" class="empty-cell">No hay conversaciones registradas.</td>
          </tr>
          <tr v-for="conversation in conversations" :key="conversation.id">
            <td>
              <div class="visitor-cell">
                <span class="visitor-name">{{ conversation.visitorName || 'Visitante anónimo' }}</span>
                <span class="visitor-email">{{ conversation.visitorEmail || 'Sin email' }}</span>
              </div>
            </td>
            <td>
              <span :class="['status-pill', conversation.status.toLowerCase()]">
                {{ conversation.status }}
              </span>
            </td>
            <td>
              <span :class="['human-badge', conversation.requiresHuman ? 'active' : 'inactive']">
                <template v-if="conversation.requiresHuman">
                  <Check class="w-4 h-4 mr-1 inline-block" /> Sí
                </template>
                <template v-else>
                  <Minus class="w-4 h-4 mr-1 inline-block" /> No
                </template>
              </span>
            </td>
            <td>{{ formatDate(conversation.createdAt) }}</td>
            <td>
              <button class="view-button" type="button" @click="openConversation(conversation)">Ver</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination-controls">
      <button class="secondary-button" type="button" :disabled="isFirstPage" @click="prevPage">
        Anterior
      </button>
      <span class="pagination-label">
        Página {{ currentPage }} de {{ totalPages }}
      </span>
      <button class="secondary-button" type="button" :disabled="isLastPage" @click="nextPage">
        Siguiente
      </button>
    </div>

    <div v-if="selectedConversation" class="modal-backdrop" @click.self="closeConversation">
      <div class="message-modal">
        <div class="modal-header">
          <div>
            <p class="eyebrow">Intercambio</p>
            <h2>{{ selectedConversation.visitorName || 'Visitante anónimo' }} — {{ formatDate(selectedConversation.createdAt) }}</h2>
          </div>
          <button class="close-button" type="button" @click="closeConversation">Cerrar</button>
        </div>

        <div class="message-list">
          <div
            v-for="message in selectedConversation.messages"
            :key="message.id"
            :class="['message-bubble', message.sender === 'visitor' ? 'visitor' : 'agent']"
          >
            <p class="message-text">{{ message.text }}</p>
            <span class="message-time">{{ formatTime(message.createdAt) }}</span>
          </div>
        </div>

        <div v-if="selectedConversation.requiresHuman" class="human-flag">
          <AlertTriangle class="inline-block w-5 h-5 mr-2" /> Este visitante solicitó hablar con un asesor humano.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, onMounted } from 'vue'
import { Check, Minus, AlertTriangle } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import { getConversations, type Conversation, type PaginatedConversations } from '../services/conversationsService'

const authStore = useAuthStore()

interface ConversationMessage {
  id: number
  sender: 'visitor' | 'assistant'
  text: string
  createdAt: string
}

interface Conversation {
  id: number
  visitorName?: string
  visitorEmail?: string
  status: string
  requiresHuman: boolean
  createdAt: string
  messages: ConversationMessage[]
}

const conversations = ref<Conversation[]>([])
const selectedConversation = ref<Conversation | null>(null)
const currentPage = ref(1)
const limit = ref(10)
const totalConversations = ref(0)

const totalPages = computed(() => Math.max(1, Math.ceil(totalConversations.value / limit.value)))
const isFirstPage = computed(() => currentPage.value <= 1)
const isLastPage = computed(() => currentPage.value >= totalPages.value)

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('es-CL', { dateStyle: 'medium' })
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString('es-CL', { timeStyle: 'short' })
}

async function loadConversations() {
  try {
    const response = await getConversations(currentPage.value, limit.value)
    conversations.value = response.conversations
    totalConversations.value = response.total
  } catch (error) {
    console.error('Error loading conversations:', error)
  }
}

function prevPage() {
  if (isFirstPage.value) return
  currentPage.value -= 1
  loadConversations()
}

function nextPage() {
  if (isLastPage.value) return
  currentPage.value += 1
  loadConversations()
}

function openConversation(conversation: Conversation) {
  selectedConversation.value = conversation
}

function closeConversation() {
  selectedConversation.value = null
}

onMounted(loadConversations)
</script>

<style scoped>
.conversations-shell {
  display: grid;
  gap: 1.5rem;
}

.conversations-header {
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
  max-width: 56rem;
}

.conversations-card {
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 1.25rem;
  overflow: hidden;
}

.conversations-table {
  width: 100%;
  border-collapse: collapse;
}

.conversations-table th,
.conversations-table td {
  padding: 1rem 1.25rem;
  text-align: left;
  color: #cbd5e1;
  border-bottom: 1px solid #1f2937;
}

.conversations-table th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #94a3b8;
}

.empty-cell {
  text-align: center;
  color: #94a3b8;
  padding: 2rem 1.25rem;
}

.visitor-cell {
  display: grid;
  gap: 0.25rem;
}

.visitor-name {
  color: #f8fafc;
  font-weight: 600;
}

.visitor-email {
  color: #94a3b8;
  font-size: 0.9rem;
}

.status-pill,
.human-badge {
  display: inline-flex;
  padding: 0.4rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.status-pill.open {
  background: rgba(34, 197, 94, 0.15);
  color: #a7f3d0;
}

.status-pill.pending {
  background: rgba(251, 191, 36, 0.15);
  color: #fef3c7;
}

.status-pill.closed {
  background: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
}

.human-badge.active {
  background: rgba(239, 68, 68, 0.15);
  color: #fca5a5;
}

.human-badge.inactive {
  color: #64748b;
}

.view-button {
  border: 1px solid #4f46e5;
  background: #4f46e5;
  color: #ffffff;
  border-radius: 0.9rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.view-button:hover {
  background: #4338ca;
  transform: translateY(-1px);
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.75);
  display: grid;
  place-items: center;
  padding: 1.5rem;
  z-index: 50;
}

.message-modal {
  width: min(100%, 760px);
  background: #0f172a;
  border: 1px solid #1f2937;
  border-radius: 1.5rem;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  max-height: 80vh;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #1f2937;
  padding-bottom: 1rem;
}

.modal-header h2 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.25rem;
}

.close-button {
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  transition: color 0.2s ease;
}

.close-button:hover {
  color: #f8fafc;
}

.message-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
}

.message-bubble {
  padding: 1rem 1.25rem;
  border-radius: 1rem;
  max-width: 70%;
  word-wrap: break-word;
}

.message-bubble.visitor {
  background: #1f2937;
  color: #f8fafc;
  align-self: flex-start;
}

.message-bubble.agent {
  background: #4338ca;
  color: #ffffff;
  align-self: flex-end;
}

.message-text {
  margin: 0;
  line-height: 1.5;
}

.message-time {
  display: block;
  margin-top: 0.5rem;
  font-size: 0.85rem;
  opacity: 0.7;
}

.human-flag {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 0.75rem;
  padding: 1rem;
  color: #fca5a5;
  text-align: center;
  margin-top: 1rem;
}
</style>


<style scoped>
.conversations-shell {
  display: grid;
  gap: 1.5rem;
}

.conversations-header {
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
  max-width: 56rem;
}

.conversations-card {
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 1.25rem;
  overflow: hidden;
}

.conversations-table {
  width: 100%;
  border-collapse: collapse;
}

.conversations-table th,
.conversations-table td {
  padding: 1rem 1.25rem;
  text-align: left;
  color: #cbd5e1;
  border-bottom: 1px solid #1f2937;
}

.conversations-table th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: #94a3b8;
}

.visitor-cell {
  display: grid;
  gap: 0.25rem;
}

.visitor-name {
  color: #f8fafc;
  font-weight: 600;
}

.visitor-email {
  color: #94a3b8;
  font-size: 0.9rem;
}

.status-pill {
  display: inline-flex;
  padding: 0.4rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.status-pill.abierta {
  background: rgba(34, 197, 94, 0.15);
  color: #a7f3d0;
}

.status-pill.cerrada {
  background: rgba(59, 130, 246, 0.15);
  color: #bfdbfe;
}

.status-pill.pendiente {
  background: rgba(251, 191, 36, 0.15);
  color: #fef3c7;
}

.view-button {
  border: 1px solid #4f46e5;
  background: #4f46e5;
  color: #ffffff;
  border-radius: 0.9rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  transition: transform 0.2s ease, background-color 0.2s ease;
}

.view-button:hover {
  background: #4338ca;
  transform: translateY(-1px);
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.75);
  display: grid;
  place-items: center;
  padding: 1.5rem;
  z-index: 50;
}

.message-modal {
  width: min(100%, 760px);
  background: #0f172a;
  border: 1px solid #1f2937;
  border-radius: 1.5rem;
  padding: 1.5rem;
  box-shadow: 0 30px 80px rgba(15, 23, 42, 0.35);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  margin-bottom: 1.25rem;
}

.modal-header h2 {
  margin: 0;
  color: #f8fafc;
  font-size: 1.4rem;
}

.close-button {
  border: 1px solid #374151;
  background: #111827;
  color: #f8fafc;
  border-radius: 9999px;
  padding: 0.75rem 1rem;
  cursor: pointer;
}

.message-list {
  display: grid;
  gap: 0.85rem;
}

.message-bubble {
  max-width: 85%;
  padding: 1rem 1.1rem;
  border-radius: 1.25rem;
  position: relative;
}

.message-bubble.visitor {
  justify-self: start;
  background: #111827;
  border: 1px solid #1f2937;
  color: #f8fafc;
}

.message-bubble.agent {
  justify-self: end;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid rgba(59, 130, 246, 0.24);
  color: #bfdbfe;
}

.message-text {
  margin: 0 0 0.5rem;
  line-height: 1.75;
}

.message-time {
  font-size: 0.8rem;
  color: #94a3b8;
}

@media (max-width: 720px) {
  .conversations-table th,
  .conversations-table td {
    padding: 0.85rem 0.9rem;
  }

  .message-modal {
    padding: 1rem;
  }
}
</style>
<template>
  <div class="px-6 py-6">
    <div class="flex items-start justify-between mb-6">
      <div>
        <p class="text-sm text-gray-400">Base de conocimiento</p>
        <h1 class="text-2xl font-semibold text-white">Documentos</h1>
        <p class="text-sm text-gray-300 mt-1">Gestiona y sube recursos internos.</p>
      </div>
      <div>
        <button class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded" type="button" @click="openModal">Subir documento</button>
      </div>
    </div>

    <section class="bg-gray-900/40 rounded-lg p-4">
      <div class="flex flex-col md:flex-row md:items-end md:justify-between gap-3 mb-4">
        <div class="flex items-center gap-3 w-full md:w-2/3">
          <input placeholder="Buscar por título o archivo" v-model="search" @input="onSearch" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
        </div>
        <div class="flex items-center gap-3">
          <select v-model="filterType" @change="onSearch" class="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
            <option value="">Todos los tipos</option>
            <option value="Manual">Manual</option>
            <option value="FAQ">FAQ</option>
            <option value="Política">Política</option>
            <option value="Procedimiento">Procedimiento</option>
          </select>
          <select v-model="filterStatus" @change="onSearch" class="bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
            <option value="">Todos</option>
            <option value="Publicado">Publicado</option>
            <option value="Borrador">Borrador</option>
          </select>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead class="text-left text-gray-400">
            <tr>
              <th class="py-3 pr-4">Título</th>
              <th class="py-3 pr-4">Tipo</th>
              <th class="py-3 pr-4">Estado</th>
              <th class="py-3 pr-4">Archivo</th>
              <th class="py-3 pr-4">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700">
            <tr v-for="doc in documents" :key="doc.id" class="hover:bg-gray-900/50">
              <td class="py-3 pr-4">{{ doc.title }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ doc.type }}</td>
              <td class="py-3 pr-4">
                <span :class="['px-2 py-1 rounded-full text-xs font-medium', doc.status === 'Publicado' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-200']">{{ doc.status }}</span>
              </td>
              <td class="py-3 pr-4">
                <a v-if="doc.url" href="#" @click.prevent="openPreview(doc)" class="text-indigo-400">{{ doc.fileName }}</a>
                <span v-else class="text-gray-300">{{ doc.fileName }}</span>
              </td>
              <td class="py-3 pr-4">
                <button class="px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-sm" type="button" @click="removeDocument(doc.id)">Eliminar</button>
              </td>
            </tr>
            <tr v-if="documents.length === 0">
              <td colspan="5" class="py-6 text-center text-gray-400">No hay documentos.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="flex items-center justify-between mt-4">
      <div class="text-sm text-gray-400">Total: {{ total }}</div>
      <div class="flex items-center gap-3">
        <button class="px-3 py-1 bg-transparent border border-gray-700 text-gray-300 rounded" :disabled="page<=1" @click="prevPage">Anterior</button>
        <span class="text-sm text-gray-300">Página {{ page }} / {{ Math.max(1, Math.ceil(total/pageSize)) }}</span>
        <button class="px-3 py-1 bg-indigo-600 text-white rounded" :disabled="page*pageSize>=total" @click="nextPage">Siguiente</button>
      </div>
    </div>

    <!-- Upload Modal -->
    <div v-if="showModal" class="fixed inset-0 z-40 flex items-center justify-center bg-black/60" @click.self="closeModal">
      <div class="w-full max-w-2xl bg-gray-900 rounded shadow-lg">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h2 class="text-lg text-white">Subir documento</h2>
          <button class="text-gray-300 hover:text-white text-2xl" type="button" @click="closeModal">×</button>
        </header>
        <div class="p-4">
          <form ref="uploadForm" @submit.prevent="saveDocument" class="space-y-3">
            <div>
              <label class="text-sm text-gray-300">Título del documento</label>
              <input id="docTitle" v-model="form.title" type="text" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" required />
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-gray-300">Tipo de documento</label>
                <select id="docType" v-model="form.type" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
                  <option value="Manual">Manual</option>
                  <option value="FAQ">FAQ</option>
                  <option value="Política">Política</option>
                  <option value="Procedimiento">Procedimiento</option>
                </select>
              </div>
              <div>
                <label class="text-sm text-gray-300">Estado</label>
                <select id="docStatus" v-model="form.status" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
                  <option value="Publicado">Publicado</option>
                  <option value="Borrador">Borrador</option>
                </select>
              </div>
            </div>
            <div>
              <label class="text-sm text-gray-300">Archivo</label>
              <input id="docFile" ref="fileInput" type="file" @change="handleFileChange" class="w-full text-sm text-gray-200" required />
              <p v-if="form.fileName" class="text-sm text-gray-400 mt-1">Archivo seleccionado: {{ form.fileName }}</p>
            </div>
            <div>
              <label class="text-sm text-gray-300">Notas (opcional)</label>
              <textarea id="docNotes" v-model="form.notes" rows="3" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"></textarea>
            </div>
            <div class="flex justify-end gap-3 pt-2">
              <button type="button" class="px-4 py-2 bg-transparent border border-gray-700 text-gray-300 rounded" @click="closeModal">Cancelar</button>
              <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded">Subir</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Preview Modal -->
    <div v-if="showPreview" class="fixed inset-0 z-40 flex items-center justify-center bg-black/60" @click.self="closePreview">
      <div class="w-full max-w-4xl bg-gray-900 rounded shadow-lg">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h2 class="text-lg text-white">Vista previa</h2>
          <button class="text-gray-300 hover:text-white text-2xl" type="button" @click="closePreview">×</button>
        </header>
        <div class="p-4">
          <iframe v-if="previewUrl" :src="previewUrl" class="w-full h-[70vh] border-0"></iframe>
          <p v-else class="text-gray-300">No disponible</p>
        </div>
      </div>
    </div>

    <div v-if="message" class="fixed bottom-6 right-6 px-4 py-2 rounded bg-green-600 text-white">{{ message }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getDocumentsWithParams, uploadDocumentWithProgress, deleteDocument, type KnowledgeDocument } from '../services/knowledgeBaseService'

const showModal = ref(false)
const uploadForm = ref<HTMLFormElement | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

const documents = ref<KnowledgeDocument[]>([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)
const search = ref('')
const filterType = ref('')
const filterStatus = ref('')
const uploading = ref(false)
const uploadingProgress = ref(0)
const message = ref('')
const messageType = ref<'success'|'error'|'info'>('')
const showPreview = ref(false)
const previewUrl = ref('')

const form = ref({
  title: '',
  type: 'Manual',
  status: 'Publicado',
  fileName: '',
  notes: ''
})

function resetForm() {
  form.value = {
    title: '',
    type: 'Manual',
    status: 'Publicado',
    fileName: '',
    notes: ''
  }
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

function openModal() {
  resetForm()
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function handleFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (file) {
    form.value.fileName = file.name
  } else {
    form.value.fileName = ''
  }
}

async function saveDocument() {
  const formElement = uploadForm.value
  if (!formElement) return

  if (!formElement.reportValidity() || !formElement.checkValidity()) return

  const file = fileInput.value?.files?.[0]
  if (!file) {
    alert('Seleccione un archivo para subir')
    return
  }

  const fd = new FormData()
  fd.append('file', file)
  fd.append('title', form.value.title)
  fd.append('type', form.value.type)
  fd.append('status', form.value.status)
  fd.append('notes', form.value.notes || '')

  try {
    uploading.value = true
    uploadingProgress.value = 0
    const created = await uploadDocumentWithProgress(fd, (pct) => {
      uploadingProgress.value = pct
    })
    message.value = 'Documento subido correctamente'
    messageType.value = 'success'
    await loadDocuments()
    closeModal()
    resetForm()
  } catch (err) {
    console.error('[Knowledge] upload failed', err)
    message.value = 'Error subiendo documento'
    messageType.value = 'error'
  } finally {
    uploading.value = false
    uploadingProgress.value = 0
    setTimeout(()=>{ message.value = ''; messageType.value = 'info' }, 3000)
  }
}

async function loadDocuments() {
  try {
    const res = await getDocumentsWithParams({ page: page.value, pageSize: pageSize.value, q: search.value, type: filterType.value || undefined, status: filterStatus.value || undefined })
    documents.value = res.items
    total.value = res.total
  } catch (err) {
    console.warn('[Knowledge] could not load documents, using empty list', err)
    documents.value = []
    total.value = 0
  }
}

async function removeDocument(id: number) {
  if (!confirm('¿Eliminar este documento?')) return
  try {
    await deleteDocument(id)
    await loadDocuments()
    message.value = 'Documento eliminado'
    messageType.value = 'success'
  } catch (err) {
    console.error('[Knowledge] delete failed', err)
    alert('Error eliminando documento')
  }
}

function onSearch() {
  page.value = 1
  void loadDocuments()
}

function prevPage() { if (page.value>1) { page.value--; void loadDocuments() } }
function nextPage() { if (page.value*pageSize.value < total.value) { page.value++; void loadDocuments() } }

async function openPreview(doc: KnowledgeDocument) {
  try {
    // prefer signed url from backend (works for S3 or local paths)
    const signed = await getSignedUrl(doc.id)
    previewUrl.value = signed.url || doc.url || ''
  } catch (e) {
    // fallback
    previewUrl.value = doc.url || ''
  }
  showPreview.value = true
}

function closePreview() { showPreview.value = false; previewUrl.value = '' }

onMounted(() => {
  void loadDocuments()
})
</script>

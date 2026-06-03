<template>
  <div class="px-6 py-6">
    <div class="flex items-start justify-between mb-6">
      <div>
        <p class="text-sm text-gray-400">Categorías</p>
        <h1 class="text-2xl font-semibold text-white">Gestión de categorías</h1>
        <p class="text-sm text-gray-300 mt-1">Mantén tu catálogo organizado con categorías claras.</p>
      </div>
      <div>
        <button
          v-if="authStore.canManageProducts"
          class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded"
          type="button"
          @click="openModal"
        >
          Nueva categoría
        </button>
        <p v-else class="text-sm text-gray-400">Solo Owner y Admin pueden crear o eliminar categorías.</p>
      </div>
    </div>

    <section class="bg-gray-900/40 rounded-lg p-4">
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead class="text-left text-gray-400">
            <tr>
              <th class="py-3 pr-4">Nombre</th>
              <th class="py-3 pr-4">Descripción</th>
              <th class="py-3 pr-4">Tipo</th>
              <th class="py-3 pr-4">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700">
            <tr v-for="category in categories" :key="category.id" class="hover:bg-gray-900/50">
              <td class="py-3 pr-4">{{ category.name }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ category.description }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ category.productType ?? '-' }}</td>
              <td class="py-3 pr-4 flex flex-wrap gap-2">
                <button
                  class="inline-flex items-center gap-2 px-3 py-1 bg-yellow-600 hover:bg-yellow-500 text-white rounded text-sm"
                  type="button"
                  @click="openModal(category)"
                >
                  <Edit3 class="w-4 h-4" />
                  Editar
                </button>
                <button
                  class="inline-flex items-center gap-2 px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-sm"
                  type="button"
                  @click="deleteCategory(category.id)"
                >
                  <Trash2 class="w-4 h-4" />
                  Eliminar
                </button>
              </td>
            </tr>
            <tr v-if="categories.length === 0">
              <td colspan="4" class="py-6 text-center text-gray-400">No hay categorías creadas.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="showModal" class="fixed inset-0 z-40 flex items-center justify-center bg-black/60" @click.self="closeModal">
      <div class="w-full max-w-lg bg-gray-900 rounded shadow-lg">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h2 class="text-lg text-white">{{ modalTitle }}</h2>
          <button class="text-gray-300 hover:text-white text-2xl" type="button" @click="closeModal">×</button>
        </header>
        <div class="p-4">
          <form @submit.prevent="saveCategory" class="space-y-3">
            <div>
              <label class="text-sm text-gray-300">Nombre</label>
              <input id="categoryName" v-model="form.name" type="text" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" required />
            </div>
            <div>
              <label class="text-sm text-gray-300">Descripción</label>
              <textarea id="categoryDescription" v-model="form.description" rows="3" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"></textarea>
            </div>
            <div>
              <label class="text-sm text-gray-300">Tipo de producto</label>
              <input id="categoryProductType" v-model="form.productType" type="text" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button type="button" class="px-4 py-2 bg-transparent border border-gray-700 text-gray-300 rounded" @click="closeModal">Cerrar</button>
              <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded">{{ modalAction }}</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { Edit3, Trash2 } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import {
  createCategory,
  deleteCategory as deleteCategoryService,
  getCategories,
  updateCategory,
  type Category
} from '../services/categoriesService'

interface CategoryRow {
  id: number
  name: string
  description: string
  productType?: string | null
}

const authStore = useAuthStore()
const showModal = ref(false)
const categories = ref<CategoryRow[]>([])
const editingCategoryId = ref<number | null>(null)

const form = reactive({
  name: '',
  description: '' as string | null,
  productType: '' as string | null
})

const modalTitle = computed(() => (editingCategoryId.value ? 'Editar categoría' : 'Nueva categoría'))
const modalAction = computed(() => (editingCategoryId.value ? 'Guardar cambios' : 'Crear categoría'))

function resetForm() {
  form.name = ''
  form.description = ''
  editingCategoryId.value = null
}

function openModal(category?: CategoryRow) {
  if (!authStore.canManageProducts) {
    return
  }

  if (category) {
    editingCategoryId.value = category.id
    form.name = category.name
    form.description = category.description
    form.productType = category.productType ?? ''
  } else {
    resetForm()
  }

  showModal.value = true
}

function closeModal() {
  showModal.value = false
  resetForm()
}

async function loadCategories() {
  try {
    const data = await getCategories()
    categories.value = data.map((category) => ({
      id: category.id,
      name: category.name,
        description: category.description ?? '',
        productType: category.productType ?? ''
    }))
  } catch (error) {
    console.error('[Categories] Error cargando categorías:', error)
  }
}

async function saveCategory() {
  if (!authStore.canManageProducts) {
    return
  }

  if (!form.name.trim()) {
    return
  }

  try {
    if (editingCategoryId.value) {
      const updated = await updateCategory(editingCategoryId.value, {
        name: form.name,
        description: form.description || undefined,
        productType: form.productType || undefined
      })

      categories.value = categories.value.map((category) =>
        category.id === updated.id
          ? { id: updated.id, name: updated.name, description: updated.description ?? '' }
          : category
      )
    } else {
      const category = await createCategory({
        name: form.name,
        description: form.description || undefined,
        productType: form.productType || undefined
      })

      categories.value.unshift({
        id: category.id,
        name: category.name,
        description: category.description ?? ''
      })
    }

    closeModal()
  } catch (error) {
    console.error('[Categories] Error guardando categoría:', error)
  }
}

async function deleteCategory(id: number) {
  if (!authStore.canManageProducts) {
    return
  }

  if (!confirm('¿Eliminar esta categoría? Esta acción no se puede deshacer.')) {
    return
  }

  try {
    await deleteCategoryService(id)
    categories.value = categories.value.filter((category) => category.id !== id)
  } catch (error) {
    console.error('[Categories] Error eliminando categoría:', error)
  }
}

onMounted(loadCategories)
</script>

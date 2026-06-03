<template>
  <div class="px-6 py-6">
    <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
      <div>
        <p class="text-sm text-gray-400">Inventario</p>
        <h1 class="text-2xl font-semibold text-white">Productos</h1>
        <p class="text-sm text-gray-300 mt-1">Administra tu catálogo con datos reales y rápidos.</p>
      </div>
      <div class="flex flex-wrap items-center gap-3">
        <p v-if="!authStore.canManageProducts" class="text-sm text-gray-400">Solo Owner y Admin pueden crear o editar productos.</p>
        <button
          v-if="authStore.canManageProducts"
          class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded shadow"
          type="button"
          @click="openModal()"
        >
          <Plus class="w-4 h-4" />
                  <button
                    class="inline-flex items-center gap-2 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-sm"
                    type="button"
                    @click="confirmAndShowProductBarcode(product)"
                  >
                    Etiqueta
                  </button>
          Nuevo producto
        </button>
        <button v-if="authStore.canManageProducts" class="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded shadow" type="button" @click="openScanner">
          Escanear
        </button>
      </div>
    </div>
                  <label class="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-sm cursor-pointer">
                    Imagen
                    <input type="file" accept="image/*" class="hidden" @change="uploadImageForRow($event, product.id)" />
                  </label>
                </div>
      <div class="w-full max-w-md bg-gray-900 rounded shadow-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg text-white">Escáner de código de barras</h3>
          <button class="text-gray-300" @click="closeScanner">×</button>
        </div>
        <div id="qr-reader" class="w-full" style="min-height:300px"></div>
      </div>
    </div>

    <section class="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-4 mb-6">
      <div class="grid gap-3">
        <div class="flex flex-col sm:flex-row gap-3">
          <div class="flex-1">
            <label for="productSearch" class="block text-sm text-gray-300 mb-1">Buscar</label>
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                id="productSearch"
                v-model="searchTerm"
                type="search"
                placeholder="Nombre, SKU o descripción"
                class="w-full bg-gray-900 border border-gray-700 rounded pl-10 pr-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div class="w-full sm:w-80">
            <label for="categoryFilter" class="block text-sm text-gray-300 mb-1">Categoría</label>
            <select
              id="categoryFilter"
              v-model="categoryFilter"
              class="w-full bg-gray-900 border border-gray-700 rounded px-3 py-2 text-white"
            >
              <option value="">Todas</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
            </select>
          </div>
        </div>
      </div>

      <div class="flex items-end justify-end">
        <button
          class="inline-flex items-center gap-2 justify-center w-full bg-transparent border border-gray-700 text-gray-200 px-4 py-2 rounded hover:bg-gray-800"
          type="button"
          @click="refreshProducts"
        >
          <Search class="w-4 h-4" />
          Actualizar
        </button>
      </div>
    </section>

    <section class="bg-gradient-to-br from-gray-800/60 to-gray-900/40 rounded-lg p-4">
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-700">
          <thead>
            <tr class="text-left text-sm text-gray-400">
              <th class="py-3 pr-4">Nombre</th>
              <th class="py-3 pr-4">SKU</th>
              <th class="py-3 pr-4">Precio</th>
              <th class="py-3 pr-4">Stock</th>
              <th class="py-3 pr-4">Categoría</th>
              <th class="py-3 pr-4">Estado</th>
              <th class="py-3 pr-4">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700 text-sm">
            <tr v-for="product in pagedProducts" :key="product.id" class="hover:bg-gray-900/50">
              <td class="py-3 pr-4 font-medium text-white">{{ product.name }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ product.sku }}</td>
              <td class="py-3 pr-4 text-gray-200">{{ product.price }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ product.stock }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ product.category }}</td>
              <td class="py-3 pr-4">
                <span
                  :class="[
                    'inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold',
                    product.status === 'Activo' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-200'
                  ]"
                >
                  {{ product.status }}
                </span>
              </td>
              <td class="py-3 pr-4">
                <div class="flex flex-wrap gap-2">
                  <button
                    v-if="authStore.canManageProducts"
                    class="inline-flex items-center gap-2 px-3 py-1 bg-yellow-600 hover:bg-yellow-500 text-white rounded text-sm"
                    type="button"
                    @click="editProduct(product)"
                  >
                    <Edit3 class="w-4 h-4" />
                    Editar
                  </button>
                  <button
                    v-if="authStore.canManageProducts"
                    class="inline-flex items-center gap-2 px-3 py-1 bg-red-600 hover:bg-red-500 text-white rounded text-sm"
                    type="button"
                    @click="deleteProductById(product.id)"
                  >
                    <Trash2 class="w-4 h-4" />
                    Eliminar
                  </button>
                  <button
                    class="inline-flex items-center gap-2 px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white rounded text-sm"
                    type="button"
                    @click="viewProduct(product)"
                  >
                    <Eye class="w-4 h-4" />
                    Ver
                  </button>
                  <button
                    class="inline-flex items-center gap-2 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-sm"
                    type="button"
                    @click="sellProductById(product.id)"
                  >
                    Vender
                  </button>
                  <button
                    class="inline-flex items-center gap-2 px-3 py-1 bg-sky-600 hover:bg-sky-500 text-white rounded text-sm"
                    type="button"
                    @click="showProductBarcode(product)"
                  >
                    Etiqueta
                  </button>
                  <label class="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-sm cursor-pointer">
                    Imagen
                    <input type="file" accept="image/*" class="hidden" @change="uploadImageForRow($event, product.id)" />
                  </label>
                </div>
              </td>
            </tr>
            <tr v-if="products.length === 0">
              <td colspan="7" class="py-6 text-center text-gray-400">No hay productos que coincidan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mt-4">
      <div class="text-sm text-gray-400">Total: {{ totalProducts }}</div>
      <div class="flex flex-wrap items-center gap-3">
        <button
          class="inline-flex items-center gap-2 px-3 py-1 bg-transparent border border-gray-700 text-gray-300 rounded"
          type="button"
          :disabled="isFirstPage"
          @click="prevPage"
        >
          <ChevronLeft class="w-4 h-4" />
          Anterior
        </button>
        <span class="text-sm text-gray-300">Página {{ currentPage }} de {{ totalPages }}</span>
        <button
          class="inline-flex items-center gap-2 px-3 py-1 bg-indigo-600 text-white rounded"
          type="button"
          :disabled="isLastPage"
          @click="nextPage"
        >
          Siguiente
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div class="w-full max-w-2xl bg-gray-900 rounded shadow-lg overflow-hidden">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <div>
            <h2 class="text-lg font-semibold text-white">{{ modalTitle }}</h2>
            <p class="text-sm text-gray-400">{{ modalSubtitle }}</p>
          </div>
          <button class="text-gray-300 hover:text-white text-2xl" type="button" @click="closeModal">×</button>
        </header>
        <div class="p-4">
          <form ref="productForm" @submit.prevent="saveProduct" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="text-sm text-gray-300">Nombre</label>
                <input
                  v-model="form.name"
                  class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                  required
                />
              </div>
              <div>
                <label class="text-sm text-gray-300">SKU</label>
                <input
                  v-model="form.sku"
                  class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="text-sm text-gray-300">Costo (proveedor)</label>
                <input v-model.number="form.costPrice" type="number" min="0" step="0.01" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
              </div>
              <div>
                <label class="text-sm text-gray-300">Lote</label>
                <input v-model="form.batchNumber" type="text" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
              </div>
              <div>
                <label class="text-sm text-gray-300">Foto</label>
                <input type="file" accept="image/*" @change="onImageSelected" class="w-full text-sm text-gray-300" />
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="text-sm text-gray-300">Precio</label>
                <input
                  v-model.number="form.price"
                  type="number"
                  min="0"
                  step="0.01"
                  class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                  required
                />
              </div>
              <div>
                <label class="text-sm text-gray-300">Stock</label>
                <input
                  v-model.number="form.inventory"
                  type="number"
                  min="0"
                  class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                  required
                />
              </div>
              <div>
                <label class="text-sm text-gray-300">Categoría</label>
                <select
                  v-model="form.categoryId"
                  class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
                >
                  <option :value="undefined">Sin categoría</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
                </select>
              </div>
            </div>

            <div>
              <label class="text-sm text-gray-300">Descripción</label>
              <textarea
                v-model="form.description"
                rows="3"
                class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white"
              ></textarea>
            </div>

            <div class="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button type="button" class="px-4 py-2 bg-transparent border border-gray-700 text-gray-300 rounded" @click="closeModal">Cancelar</button>
              <button type="button" class="px-4 py-2 bg-gray-700 text-white rounded" @click.prevent="generateBarcode">Generar etiqueta</button>
              <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
    <div v-if="showBarcode" class="fixed inset-0 z-60 flex items-center justify-center bg-black/60 px-4">
      <div class="w-full max-w-md bg-gray-900 rounded shadow-lg p-6">
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg text-white">Etiqueta / Código de barras</h3>
          <button class="text-gray-300" @click="showBarcode = false">×</button>
        </div>
        <div class="flex flex-col items-center gap-4">
          <template v-if="barcodeImageUrl">
            <img :src="barcodeImageUrl" alt="Etiqueta" class="max-h-64" />
            <div class="flex gap-3">
              <button class="px-4 py-2 bg-gray-700 text-white rounded" type="button" @click="printBarcodeImage">Imprimir</button>
            </div>
          </template>
          <template v-else>
            <svg ref="barcodeSvg"></svg>
            <div class="flex gap-3">
              <button class="px-4 py-2 bg-gray-700 text-white rounded" type="button" @click="printBarcode">Imprimir</button>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ChevronLeft, ChevronRight, Edit3, Eye, Plus, Search, Trash2 } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'
import {
  createProduct,
  deleteProduct,
  getProducts,
  type Product,
  updateProduct,
  sellProduct,
  uploadProductImage
  , getProductBarcode
} from '../services/productsService'
import JsBarcode from 'jsbarcode'
import { Html5Qrcode } from 'html5-qrcode'
import { getCategories, type Category } from '../services/categoriesService'

interface ProductRow {
  id: number
  name: string
  sku?: string
  price: string
  cost: string
  category: string
  categoryId?: number | null
  description?: string | null
  stock: number
  status: 'Activo' | 'Inactivo'
}

const authStore = useAuthStore()
const canManageProducts = computed(() => authStore.canManageProducts)
const showModal = ref(false)
const productForm = ref<HTMLFormElement | null>(null)
const products = ref<ProductRow[]>([])
const categories = ref<Category[]>([])
const searchTerm = ref('')
const categoryFilter = ref<number | ''>('')
const currentPage = ref(1)
const limit = ref(10)
const totalProducts = ref(0)
const searchTimeout = ref<number | null>(null)
const editingProductId = ref<number | null>(null)

const defaultForm = {
  name: '',
  sku: '',
  price: 0,
  inventory: 0,
  costPrice: 0,
  imageUrl: undefined as string | undefined | null,
  batchNumber: '' as string | null,
  barcode: '' as string | null,
  categoryId: undefined as number | null | undefined,
  description: ''
}

const form = ref({ ...defaultForm })

const showBarcode = ref(false)
const barcodeSvg = ref<SVGSVGElement | null>(null)
const barcodeImageUrl = ref<string | null>(null)
const pendingImageFile = ref<File | null>(null)
const showScanner = ref(false)
const scannerInstance: any = ref(null)

async function onImageSelected(e: Event) {
  const input = e.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return
  const file = input.files[0]
  try {
    if (editingProductId.value) {
      // upload directly
      const resp = await uploadProductImage(editingProductId.value, file)
      form.value.imageUrl = resp.imageUrl
    } else {
      // hold until product is created
      pendingImageFile.value = file
    }
  } catch (err) {
    console.error('Image upload failed', err)
    alert('No se pudo subir la imagen')
  }
}

function generateBarcode() {
  const code = `${editingProductId.value ?? 'NEW'}-${form.value.batchNumber || Date.now()}`
  try {
    if (!barcodeSvg.value) return
    // @ts-ignore
    JsBarcode(barcodeSvg.value, code, { format: 'CODE128', displayValue: true, width: 2 })
    showBarcode.value = true
  } catch (e) {
    console.error('Barcode generation failed', e)
    alert('Error generando código de barras')
  }
}

function printBarcode() {
  if (!barcodeSvg.value) return
  const svgHtml = barcodeSvg.value.outerHTML
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`<html><body>${svgHtml}</body></html>`)
  w.document.close()
  w.print()
}

function printBarcodeImage() {
  if (!barcodeImageUrl.value) return
  const w = window.open('', '_blank')
  if (!w) return
  w.document.write(`<html><body><img src="${barcodeImageUrl.value}"/></body></html>`)
  w.document.close()
  w.print()
}

async function showProductBarcode(product: ProductRow) {
  try {
    const blob = await getProductBarcode(product.id)
    const url = URL.createObjectURL(blob)
    barcodeImageUrl.value = url
    showBarcode.value = true
  } catch (e) {
    console.error('Failed to fetch barcode', e)
    alert('No se pudo obtener la etiqueta')
  }
}

function confirmAndShowProductBarcode(product: ProductRow) {
  if (!confirm(`Generar etiqueta para ${product.name}?`)) return
  void showProductBarcode(product)
}

async function uploadImageForRow(e: Event, productId: number) {
  const input = e.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return
  const file = input.files[0]
  try {
    const resp = await uploadProductImage(productId, file)
    await loadProducts()
    // if currently editing this product, update the modal form imageUrl
    if (editingProductId.value === productId) {
      form.value.imageUrl = resp.imageUrl
    }
    alert('Imagen subida')
  } catch (err) {
    console.error('Row image upload failed', err)
    alert('No se pudo subir la imagen')
  }
}

function openScanner() {
  showScanner.value = true
  setTimeout(() => {
    try {
      const scanner = new Html5Qrcode('qr-reader')
      scannerInstance.value = scanner
      scanner.start({ facingMode: 'environment' }, { fps: 10, qrbox: 250 }, (decoded) => {
        const parts = decoded.split('-')
        const id = Number(parts[0])
        if (Number.isInteger(id) && id > 0) {
          const qty = Number(prompt(`Escaneado: ${decoded}. Cantidad a vender:`, '1'))
          if (qty && Number.isInteger(qty) && qty > 0) {
            sellProduct(id, qty).then(() => {
              loadProducts()
              alert('Venta registrada')
            }).catch(() => alert('Error procesando venta'))
          }
        }
      }, () => { })
    } catch (e) {
      console.error('Scanner init failed', e)
      alert('No se pudo iniciar la cámara')
    }
  }, 200)
}

function closeScanner() {
  showScanner.value = false
  try {
    if (scannerInstance.value) {
      scannerInstance.value.stop().then(() => scannerInstance.value.clear())
      scannerInstance.value = null
    }
  } catch (e) {
    // ignore
  }
}

const modalTitle = computed(() => (editingProductId.value ? 'Editar producto' : 'Nuevo producto'))
const modalSubtitle = computed(() => (editingProductId.value ? 'Actualiza los datos de tu producto.' : 'Crea un nuevo producto para tu inventario.'))

const totalPages = computed(() => Math.max(1, Math.ceil(totalProducts.value / limit.value)))
const isFirstPage = computed(() => currentPage.value <= 1)
const isLastPage = computed(() => currentPage.value >= totalPages.value)

const pagedProducts = computed(() => {
  const start = (currentPage.value - 1) * limit.value
  return products.value.slice(start, start + limit.value)
})

function mapProduct(product: Product): ProductRow {
  return {
    id: product.id,
    name: product.name,
    sku: product.sku ?? '',
    price: `$${product.price.toFixed(2)}`,
    cost: product.costPrice != null ? `$${product.costPrice.toFixed(2)}` : '-',
    category: product.category?.name ?? 'Sin categoría',
    categoryId: product.categoryId ?? product.category?.id ?? null,
    description: product.description ?? '',
    stock: product.inventory,
    status: product.inventory > 0 ? 'Activo' : 'Inactivo'
  }
}

function resetForm() {
  Object.assign(form.value, { ...defaultForm })
  editingProductId.value = null
}

function openModal(product?: ProductRow) {
  if (!canManageProducts.value) {
    return
  }

  if (product) {
    editingProductId.value = product.id
    form.value = {
      name: product.name,
      sku: product.sku,
      price: Number(product.price.replace(/[^0-9.]+/g, '')) || 0,
      inventory: product.stock,
      costPrice: 0,
      imageUrl: undefined,
      batchNumber: '',
      barcode: '',
      categoryId: product.categoryId ?? null,
      description: product.description ?? ''
    }
  } else {
    resetForm()
    if (categories.value.length > 0) {
      form.value.categoryId = categories.value[0].id
    }
  }

  showModal.value = true
}

function closeModal() {
  showModal.value = false
  resetForm()
}

async function loadCategories() {
  try {
    categories.value = await getCategories()
    if (!form.value.categoryId && categories.value.length > 0) {
      form.value.categoryId = categories.value[0].id
    }
  } catch (error) {
    console.error('[Products] Error cargando categorías:', error)
  }
}

async function loadProducts() {
  try {
    const params: { q?: string; categoryId?: number } = {}
    if (searchTerm.value.trim()) {
      params.q = searchTerm.value.trim()
    }
    if (categoryFilter.value) {
      params.categoryId = Number(categoryFilter.value)
    }

    const productList = await getProducts(params)
    const rows = productList.map(mapProduct)
    products.value = rows
    totalProducts.value = rows.length
  } catch (error) {
    console.error('[Products] Error cargando productos:', error)
  }
}

function queueLoadProducts() {
  if (searchTimeout.value) {
    window.clearTimeout(searchTimeout.value)
  }
  searchTimeout.value = window.setTimeout(() => {
    currentPage.value = 1
    void loadProducts()
  }, 300)
}

function refreshProducts() {
  currentPage.value = 1
  void loadProducts()
}

function prevPage() {
  if (isFirstPage.value) return
  currentPage.value -= 1
}

function nextPage() {
  if (isLastPage.value) return
  currentPage.value += 1
}

function editProduct(product: ProductRow) {
  openModal(product)
}

function viewProduct(product: ProductRow) {
  alert(`Producto: ${product.name}\nSKU: ${product.sku}\nCategoría: ${product.category}`)
}

async function deleteProductById(id: number) {
  if (!canManageProducts.value) {
    return
  }

  if (!confirm('¿Eliminar este producto? Esta acción no se puede deshacer.')) {
    return
  }

  try {
    await deleteProduct(id)
    products.value = products.value.filter((item) => item.id !== id)
    totalProducts.value = products.value.length
  } catch (error) {
    console.error('[Products] Error eliminando producto:', error)
  }
}

async function sellProductById(id: number) {
  if (!canManageProducts.value) {
    return
  }

  const qtyStr = prompt('Cantidad a vender:', '1')
  if (!qtyStr) return
  const qty = Number(qtyStr)
  if (!Number.isInteger(qty) || qty <= 0) {
    alert('Cantidad inválida')
    return
  }

  try {
    await sellProduct(id, qty)
    await loadProducts()
  } catch (e) {
    console.error('Sell failed', e)
    alert('No se pudo procesar la venta')
  }
}

async function saveProduct() {
  if (!canManageProducts.value) {
    return
  }

  const formElement = productForm.value
  if (!formElement || !formElement.reportValidity()) {
    return
  }

  const payload = {
    name: form.value.name,
    sku: form.value.sku || undefined,
    description: form.value.description || undefined,
    price: Number(form.value.price) || 0,
    inventory: Number(form.value.inventory) || 0,
    costPrice: form.value.costPrice != null ? Number(form.value.costPrice) : undefined,
    imageUrl: form.value.imageUrl ?? undefined,
    batchNumber: form.value.batchNumber || undefined,
    barcode: form.value.barcode || undefined,
    categoryId: form.value.categoryId ?? undefined
  }

  try {
    if (editingProductId.value) {
      await updateProduct(editingProductId.value, payload)
    } else {
      const created = await createProduct(payload)
      // if there was a pending image, upload it now
      if (pendingImageFile.value) {
        try {
          const resp = await uploadProductImage(created.id, pendingImageFile.value)
          await updateProduct(created.id, { imageUrl: resp.imageUrl })
        } catch (e) {
          console.error('Failed to upload pending image', e)
        }
        pendingImageFile.value = null
      }
    }
    await loadProducts()
    closeModal()
  } catch (error) {
    console.error('[Products] Error guardando producto:', error)
  }
}

watch([searchTerm, categoryFilter], queueLoadProducts)

onMounted(async () => {
  await Promise.all([loadCategories(), loadProducts()])
})
</script>

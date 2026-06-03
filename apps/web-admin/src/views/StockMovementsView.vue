<template>
  <div class="px-6 py-6">
    <div class="flex items-start justify-between mb-6">
      <div>
        <p class="text-sm text-gray-400">Movimientos de stock</p>
        <h1 class="text-2xl font-semibold text-white">Historial de movimientos</h1>
        <p class="text-sm text-gray-300 mt-1">Registra y revisa cada ajuste de inventario.</p>
      </div>
      <div>
        <button class="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded" type="button" @click="openModal">Nuevo movimiento</button>
      </div>
    </div>

    <section class="bg-gray-900/40 rounded-lg p-4">
      <div class="overflow-x-auto">
        <table class="min-w-full text-sm">
          <thead class="text-left text-gray-400">
            <tr>
              <th class="py-3 pr-4">Producto</th>
              <th class="py-3 pr-4">Tipo</th>
              <th class="py-3 pr-4">Cantidad</th>
              <th class="py-3 pr-4">Stock</th>
              <th class="py-3 pr-4">Motivo</th>
              <th class="py-3 pr-4">Fecha</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-700">
            <tr v-for="movement in movements" :key="movement.id" class="hover:bg-gray-900/50">
              <td class="py-3 pr-4">{{ movement.product?.name ?? 'Desconocido' }}</td>
              <td class="py-3 pr-4">{{ movementType(movement.change) }}</td>
              <td class="py-3 pr-4">{{ movement.change }}</td>
              <td class="py-3 pr-4">{{ movement.previousStock }} → {{ movement.newStock }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ movement.reason }}</td>
              <td class="py-3 pr-4 text-gray-300">{{ movement.createdAt }}</td>
            </tr>
            <tr v-if="movements.length === 0">
              <td colspan="6" class="py-6 text-center text-gray-400">No hay movimientos registrados.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="showModal" class="fixed inset-0 z-40 flex items-center justify-center bg-black/60" @click.self="closeModal">
      <div class="w-full max-w-2xl bg-gray-900 rounded shadow-lg">
        <header class="flex items-center justify-between px-4 py-3 border-b border-gray-800">
          <h2 class="text-lg text-white">Registrar movimiento</h2>
          <button class="text-gray-300 hover:text-white text-2xl" type="button" @click="closeModal">×</button>
        </header>
        <div class="p-4">
          <form @submit.prevent="saveMovement" class="space-y-3">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-gray-300">Producto</label>
                <select id="movementProduct" v-model.number="form.productId" required class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
                  <option value="" disabled>Seleccione un producto</option>
                  <option v-for="product in products" :key="product.id" :value="product.id">{{ product.name }}</option>
                </select>
              </div>

              <div>
                <label class="text-sm text-gray-300">Tipo</label>
                <select id="movementType" v-model="form.type" required class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white">
                  <option value="Entrada">Entrada</option>
                  <option value="Salida">Salida</option>
                  <option value="Ajuste">Ajuste</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label class="text-sm text-gray-300">Cantidad</label>
                <input id="movementQuantity" v-model.number="form.quantity" type="number" min="1" required class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
              </div>
              <div>
                <label class="text-sm text-gray-300">Motivo</label>
                <input id="movementReason" v-model="form.reason" type="text" placeholder="Motivo del movimiento" required class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white" />
              </div>
            </div>

            <div class="flex justify-end gap-3 pt-2">
              <button type="button" class="px-4 py-2 bg-transparent border border-gray-700 text-gray-300 rounded" @click="closeModal">Cerrar</button>
              <button type="submit" class="px-4 py-2 bg-indigo-600 text-white rounded">Guardar</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { createMovement, getMovements, type Movement } from '../services/stockMovementsService'
import { getProducts, type Product } from '../services/productsService'

const showModal = ref(false)

const products = ref<Product[]>([])
const movements = ref<Movement[]>([])

const form = ref({
  productId: '' as number | '',
  type: 'Entrada',
  quantity: 1,
  reason: ''
})

function openModal() {
  form.value = { productId: products.value[0]?.id ?? '', type: 'Entrada', quantity: 1, reason: '' }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function loadProducts() {
  try {
    products.value = await getProducts()
    if (!form.value.productId && products.value.length > 0) {
      form.value.productId = products.value[0].id
    }
  } catch (error) {
    console.error('[StockMovements] Error cargando productos:', error)
  }
}

async function loadMovements() {
  try {
    movements.value = await getMovements()
  } catch (error) {
    console.error('[StockMovements] Error cargando movimientos:', error)
  }
}

function parseChange() {
  const quantity = Number(form.value.quantity) || 0
  if (form.value.type === 'Salida') {
    return -Math.abs(quantity)
  }
  return Math.abs(quantity)
}

function movementType(change: number) {
  if (change > 0) return 'Entrada'
  if (change < 0) return 'Salida'
  return 'Ajuste'
}

async function saveMovement() {
  if (!form.value.productId || !form.value.type || !form.value.quantity || !form.value.reason) {
    return
  }

  try {
    const createdMovement = await createMovement({
      productId: Number(form.value.productId),
      change: parseChange(),
      reason: form.value.reason
    })

    movements.value.unshift(createdMovement)

    const product = products.value.find((item) => item.id === Number(form.value.productId))
    if (product) {
      product.inventory = createdMovement.newStock
    }

    closeModal()
  } catch (error) {
    console.error('[StockMovements] Error guardando movimiento:', error)
  }
}

onMounted(async () => {
  await Promise.all([loadProducts(), loadMovements()])
})
</script>

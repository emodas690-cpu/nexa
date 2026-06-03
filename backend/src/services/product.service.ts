import { prisma } from '../prisma'

export interface ProductCreateInput {
  name: string
  sku?: string
  description?: string | null
  price: number
  inventory: number
  costPrice?: number | null
  imageUrl?: string | null
  batchNumber?: string | null
  barcode?: string | null
  categoryId?: number
}

export interface ProductUpdateInput {
  name?: string
  sku?: string
  description?: string | null
  price?: number
  inventory?: number
  costPrice?: number | null
  imageUrl?: string | null
  batchNumber?: string | null
  barcode?: string | null
  categoryId?: number | null
}

export interface ProductListOptions {
  q?: string
  categoryId?: number
}

export async function listProducts(businessId: number, options?: ProductListOptions) {
  const where: any = { businessId }

  if (options?.q) {
    where.OR = [
      { name: { contains: options.q, mode: 'insensitive' } },
      { sku: { contains: options.q, mode: 'insensitive' } },
      { description: { contains: options.q, mode: 'insensitive' } }
    ]
  }

  if (options?.categoryId) {
    where.categoryId = options.categoryId
  }

  return prisma.product.findMany({
    where,
    include: { category: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function getProductById(id: number, businessId: number) {
  return prisma.product.findFirst({
    where: { id, businessId },
    include: { category: true }
  })
}

async function validateCategoryOwnership(categoryId: number | undefined, businessId: number) {
  if (categoryId === undefined || categoryId === null) {
    return true
  }

  const category = await prisma.category.findUnique({
    where: { id: categoryId }
  })

  return Boolean(category && category.businessId === businessId)
}

export async function createProduct(data: ProductCreateInput, businessId: number) {
  const categoryValid = await validateCategoryOwnership(data.categoryId, businessId)
  if (!categoryValid) {
    return null
  }

  return prisma.product.create({
    data: {
      name: data.name,
      sku: data.sku,
      description: data.description,
      price: data.price,
      inventory: data.inventory,
      costPrice: data.costPrice ?? undefined,
      imageUrl: data.imageUrl ?? undefined,
      batchNumber: data.batchNumber ?? undefined,
      barcode: data.barcode ?? undefined,
      categoryId: data.categoryId,
      businessId
    },
    include: { category: true }
  })
}

export async function updateProduct(id: number, data: ProductUpdateInput, businessId: number) {
  const product = await getProductById(id, businessId)
  if (!product) {
    return null
  }

  if (data.categoryId !== undefined && data.categoryId !== null) {
    const categoryValid = await validateCategoryOwnership(data.categoryId, businessId)
    if (!categoryValid) {
      return null
    }
  }

  return prisma.product.update({
    where: { id },
    data: {
      name: data.name ?? product.name,
      sku: data.sku ?? product.sku,
      description: data.description ?? product.description,
      price: data.price ?? product.price,
      inventory: data.inventory ?? product.inventory,
      costPrice: data.costPrice ?? product.costPrice,
      imageUrl: data.imageUrl ?? product.imageUrl,
      batchNumber: data.batchNumber ?? product.batchNumber,
      barcode: data.barcode ?? product.barcode,
      categoryId: data.categoryId === null ? null : data.categoryId ?? product.categoryId
    },
    include: { category: true }
  })
}

export async function deleteProduct(id: number, businessId: number) {
  const product = await getProductById(id, businessId)
  if (!product) {
    return null
  }

  return prisma.product.delete({
    where: { id }
  })
}

export async function sellProduct(productId: number, quantity: number, businessId: number) {
  const product = await getProductById(productId, businessId)
  if (!product) return null

  const prev = product.inventory
  const next = Math.max(0, prev - quantity)

  const tx = await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { inventory: next } }),
    prisma.stockMovement.create({ data: { productId, change: -quantity, previousStock: prev, newStock: next, reason: 'sale', businessId } })
  ])

  return tx[0]
}

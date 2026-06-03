import { prisma } from '../prisma'

export interface ProductCreateInput {
  name: string
  sku?: string
  description?: string | null
  price: number
  inventory: number
  categoryId?: number
}

export interface ProductUpdateInput {
  name?: string
  sku?: string
  description?: string | null
  price?: number
  inventory?: number
  categoryId?: number | null
}

export async function listProducts(businessId: number) {
  return prisma.product.findMany({
    where: { businessId },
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

import { prisma } from '../prisma'

export interface CategoryCreateInput {
  name: string
  description?: string | null
  productType?: string | null
}

export interface CategoryUpdateInput {
  name?: string
  description?: string | null
  productType?: string | null
}

export interface CategoryListOptions {
  q?: string
}

export async function listCategories(businessId: number, options?: CategoryListOptions) {
  const where: any = { businessId }

  if (options?.q) {
    where.OR = [
      { name: { contains: options.q, mode: 'insensitive' } },
      { description: { contains: options.q, mode: 'insensitive' } }
    ]
  }

  return prisma.category.findMany({
    where,
    orderBy: { createdAt: 'desc' }
  })
}

export async function getCategoryById(id: number, businessId: number) {
  return prisma.category.findFirst({
    where: { id, businessId }
  })
}

export async function createCategory(data: CategoryCreateInput, businessId: number) {
  return prisma.category.create({
    data: {
      name: data.name,
      description: data.description ?? undefined,
      productType: data.productType ?? undefined,
      businessId
    }
  })
}

export async function updateCategory(id: number, data: CategoryUpdateInput, businessId: number) {
  const category = await getCategoryById(id, businessId)
  if (!category) {
    return null
  }

  return prisma.category.update({
    where: { id },
    data: {
      name: data.name ?? category.name,
      description: data.description ?? category.description,
      productType: data.productType ?? category.productType
    }
  })
}

export async function deleteCategory(id: number, businessId: number) {
  const category = await getCategoryById(id, businessId)
  if (!category) {
    return null
  }

  return prisma.category.delete({
    where: { id }
  })
}

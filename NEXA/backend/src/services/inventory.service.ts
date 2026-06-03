import { prisma } from '../prisma'

export interface CreateMovementInput {
  productId: number
  change: number
  reason?: string | null
}

export async function listMovements(businessId: number) {
  return prisma.stockMovement.findMany({
    where: { businessId },
    include: { product: true },
    orderBy: { createdAt: 'desc' }
  })
}

export async function createMovement(data: CreateMovementInput, businessId: number) {
  const product = await prisma.product.findFirst({ where: { id: data.productId, businessId } })
  if (!product) return { error: 'Product not found' }

  const previous = product.inventory
  const next = previous + data.change
  if (next < 0) return { error: 'Insufficient stock' }

  const result = await prisma.$transaction(async (tx: any) => {
    const movement = await tx.stockMovement.create({
      data: {
        productId: product.id,
        change: data.change,
        previousStock: previous,
        newStock: next,
        reason: data.reason ?? undefined,
        businessId
      }
    })

    await tx.product.update({
      where: { id: product.id },
      data: { inventory: next }
    })

    return movement
  })

  return result
}

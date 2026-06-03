"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listMovements = listMovements;
exports.createMovement = createMovement;
const prisma_1 = require("../prisma");
async function listMovements(businessId) {
    return prisma_1.prisma.stockMovement.findMany({
        where: { businessId },
        include: { product: true },
        orderBy: { createdAt: 'desc' }
    });
}
async function createMovement(data, businessId) {
    const product = await prisma_1.prisma.product.findFirst({ where: { id: data.productId, businessId } });
    if (!product)
        return { error: 'Product not found' };
    const previous = product.inventory;
    const next = previous + data.change;
    if (next < 0)
        return { error: 'Insufficient stock' };
    const result = await prisma_1.prisma.$transaction(async (tx) => {
        const movement = await tx.stockMovement.create({
            data: {
                productId: product.id,
                change: data.change,
                previousStock: previous,
                newStock: next,
                reason: data.reason ?? undefined,
                businessId
            }
        });
        await tx.product.update({
            where: { id: product.id },
            data: { inventory: next }
        });
        return movement;
    });
    return result;
}

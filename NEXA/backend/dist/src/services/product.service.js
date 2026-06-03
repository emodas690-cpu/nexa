"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProducts = listProducts;
exports.getProductById = getProductById;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const prisma_1 = require("../prisma");
async function listProducts(businessId) {
    return prisma_1.prisma.product.findMany({
        where: { businessId },
        include: { category: true },
        orderBy: { createdAt: 'desc' }
    });
}
async function getProductById(id, businessId) {
    return prisma_1.prisma.product.findFirst({
        where: { id, businessId },
        include: { category: true }
    });
}
async function validateCategoryOwnership(categoryId, businessId) {
    if (categoryId === undefined || categoryId === null) {
        return true;
    }
    const category = await prisma_1.prisma.category.findUnique({
        where: { id: categoryId }
    });
    return Boolean(category && category.businessId === businessId);
}
async function createProduct(data, businessId) {
    const categoryValid = await validateCategoryOwnership(data.categoryId, businessId);
    if (!categoryValid) {
        return null;
    }
    return prisma_1.prisma.product.create({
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
    });
}
async function updateProduct(id, data, businessId) {
    const product = await getProductById(id, businessId);
    if (!product) {
        return null;
    }
    if (data.categoryId !== undefined && data.categoryId !== null) {
        const categoryValid = await validateCategoryOwnership(data.categoryId, businessId);
        if (!categoryValid) {
            return null;
        }
    }
    return prisma_1.prisma.product.update({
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
    });
}
async function deleteProduct(id, businessId) {
    const product = await getProductById(id, businessId);
    if (!product) {
        return null;
    }
    return prisma_1.prisma.product.delete({
        where: { id }
    });
}

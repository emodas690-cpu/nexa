"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCategories = listCategories;
exports.getCategoryById = getCategoryById;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const prisma_1 = require("../prisma");
async function listCategories(businessId) {
    return prisma_1.prisma.category.findMany({
        where: { businessId },
        orderBy: { createdAt: 'desc' }
    });
}
async function getCategoryById(id, businessId) {
    return prisma_1.prisma.category.findFirst({
        where: { id, businessId }
    });
}
async function createCategory(data, businessId) {
    return prisma_1.prisma.category.create({
        data: {
            name: data.name,
            description: data.description ?? undefined,
            businessId
        }
    });
}
async function updateCategory(id, data, businessId) {
    const category = await getCategoryById(id, businessId);
    if (!category) {
        return null;
    }
    return prisma_1.prisma.category.update({
        where: { id },
        data: {
            name: data.name ?? category.name,
            description: data.description ?? category.description
        }
    });
}
async function deleteCategory(id, businessId) {
    const category = await getCategoryById(id, businessId);
    if (!category) {
        return null;
    }
    return prisma_1.prisma.category.delete({
        where: { id }
    });
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listConversations = listConversations;
const prisma_1 = require("../prisma");
async function listConversations(req, res) {
    const businessId = req.businessId;
    if (!businessId) {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    const conversations = await prisma_1.prisma.conversation.findMany({
        where: { businessId },
        orderBy: { updatedAt: 'desc' },
        include: {
            messages: {
                orderBy: { createdAt: 'asc' }
            }
        }
    });
    return res.json({ conversations });
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findOrCreateConversation = findOrCreateConversation;
exports.recordConversationInteraction = recordConversationInteraction;
const prisma_1 = require("../prisma");
async function findOrCreateConversation(args) {
    const { businessId, sessionId, visitorEmail, visitorName } = args;
    if (sessionId) {
        const existing = await prisma_1.prisma.conversation.findFirst({
            where: {
                businessId,
                sessionId
            }
        });
        if (existing) {
            return existing;
        }
    }
    return prisma_1.prisma.conversation.create({
        data: {
            businessId,
            sessionId,
            visitorName,
            visitorEmail,
            status: 'OPEN'
        }
    });
}
async function recordConversationInteraction(args) {
    const conversation = await findOrCreateConversation({
        businessId: args.businessId,
        sessionId: args.sessionId,
        visitorName: args.visitorName,
        visitorEmail: args.visitorEmail
    });
    if (args.requiresHuman && !conversation.requiresHuman) {
        await prisma_1.prisma.conversation.update({
            where: { id: conversation.id },
            data: {
                requiresHuman: true,
                status: 'PENDING'
            }
        });
    }
    await prisma_1.prisma.conversationMessage.createMany({
        data: [
            {
                conversationId: conversation.id,
                sender: 'visitor',
                text: args.message
            },
            {
                conversationId: conversation.id,
                sender: 'assistant',
                text: args.reply
            }
        ]
    });
    return conversation;
}

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationRouter = void 0;
const express_1 = require("express");
const auth_middleware_1 = require("../middleware/auth.middleware");
const conversation_controller_1 = require("../controllers/conversation.controller");
const conversationRouter = (0, express_1.Router)();
exports.conversationRouter = conversationRouter;
conversationRouter.get('/', auth_middleware_1.authenticate, conversation_controller_1.listConversations);

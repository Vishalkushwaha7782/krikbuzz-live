import express from "express";
import { sendMessage, getMessages } from "../controllers/chatController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { askMatch } from "../controllers/askController.js";

const router = express.Router();

// Send a message (login required)
router.post("/:id/chat", authMiddleware, sendMessage);

// Get previous messages
router.get("/:id/chat", getMessages);

router.post("/:id/ask", authMiddleware, askMatch);

export default router;

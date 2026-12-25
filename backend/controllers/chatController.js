import Chat from "../models/Chat.js";
import { broadcastChat } from "../websocket/wsServer.js";

// Track message timestamps for rate limiting
const messageTimestamps = new Map();

// Send a chat message
export const sendMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { text } = req.body;

    // Validate message
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    if (text.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 500 characters",
      });
    }

    // Rate limit: maximum 5 messages in 10 seconds per user
    const now = Date.now();
    const userId = req.user._id.toString();

    const timestamps = messageTimestamps.get(userId) || [];

    const recentTimestamps = timestamps.filter(
      (timestamp) => now - timestamp < 10000,
    );

    if (recentTimestamps.length >= 5) {
      return res.status(429).json({
        success: false,
        message: "Too many messages. Please wait before sending again.",
      });
    }

    // Basic moderation
    const blockedWords = [
      "spamword1",
      "spamword2",
      "kill yourself",
      "hate speech",
    ];

    const normalizedText = text.toLowerCase();

    const containsBlockedWord = blockedWords.some((word) =>
      normalizedText.includes(word),
    );

    if (containsBlockedWord) {
      return res.status(422).json({
        success: false,
        message: "Message rejected by moderation",
      });
    }

    // Save message in MongoDB
    const chat = await Chat.create({
      matchId: id,
      userId: req.user._id,
      userName: req.user.name,
      text: text.trim(),
      moderated: true,
    });

    // Update rate limit timestamps after successful save
    recentTimestamps.push(now);
    messageTimestamps.set(userId, recentTimestamps);

    // Broadcast message to connected users
    broadcastChat(id, chat);

    return res.status(201).json({
      success: true,
      message: "Chat message sent successfully",
      chat,
    });
  } catch (error) {
    console.error("Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to send chat message",
    });
  }
};

// Get previous chat messages
export const getMessages = async (req, res) => {
  try {
    const { id } = req.params;

    const messages = await Chat.find({ matchId: id })
      .sort({ createdAt: 1 })
      .limit(100);

    return res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error("Get Chat Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch chat messages",
    });
  }
};

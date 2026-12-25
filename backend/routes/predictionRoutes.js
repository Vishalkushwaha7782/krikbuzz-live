import express from "express";
import {
  submitPrediction,
  getLeaderboard,
} from "../controllers/predictionController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Submit prediction (login required)
router.post("/:id/predictions", authMiddleware, submitPrediction);

// Get leaderboard
router.get("/:id/leaderboard", getLeaderboard);

export default router;

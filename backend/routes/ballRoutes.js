import express from "express";
import { getBalls, getMatchScore } from "../controllers/ballController.js";

const router = express.Router();

// Get balls for a particular match
router.get("/:id/balls", getBalls);

// Get live scoreboard
router.get("/:id/score", getMatchScore);

export default router;

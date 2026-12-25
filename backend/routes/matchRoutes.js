import express from "express";
import { getMatches } from "../controllers/matchController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import { startBallSimulator } from "../simulator/ballSimulator.js";

const router = express.Router();

router.get("/", getMatches);

router.post(
  "/:id/simulate",
  authMiddleware,
  authorizeRoles("admin"),
  (req, res) => {
    if (req.params.id !== "demo") {
      return res.status(404).json({ message: "Match not found" });
    }

    startBallSimulator();

    return res.status(200).json({
      success: true,
      message: "Ball simulator started",
    });
  },
);

export default router;

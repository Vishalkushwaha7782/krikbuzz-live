import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import authMiddleware from "./middleware/authMiddleware.js";
import authorizeRoles from "./middleware/roleMiddleware.js";
import matchRoutes from "./routes/matchRoutes.js";
import ballRoutes from "./routes/ballRoutes.js";
import { startBallSimulator } from "./simulator/ballSimulator.js";
import { initializeWebSocket } from "./websocket/wsServer.js";
import predictionRoutes from "./routes/predictionRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Krikbuzz Live Backend is running",
  });
});

// Protected User Profile API
app.get("/api/auth/me", authMiddleware, (req, res) => {
  res.status(200).json({
    message: "Authentication successful",
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
});

// Admin Only Dashboard API
app.get(
  "/api/admin/dashboard",
  authMiddleware,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      message: "Welcome to Admin Dashboard",
      user: req.user.name,
      role: req.user.role,
    });
  },
);

// Auth APIs
app.use("/api/auth", authRoutes);

// Match APIs
app.use("/api/matches", matchRoutes);

// Ball APIs
app.use("/api/matches", ballRoutes);

// Prediction APIs
app.use("/api/matches", predictionRoutes);

app.use("/api/matches", chatRoutes);

const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);

    // Initialize WebSocket
    initializeWebSocket(server);

    // Start live ball simulator
    startBallSimulator();
  });
};

startServer();

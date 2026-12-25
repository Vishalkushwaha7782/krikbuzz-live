import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "./config/db.js";
import Match from "./models/Match.js";
import Ball from "./models/Ball.js";
import Prediction from "./models/Prediction.js";
import Chat from "./models/Chat.js";

dotenv.config();

const resetDemo = async () => {
  try {
    await connectDB();

    await Ball.deleteMany({ matchId: "demo" });
    await Prediction.deleteMany({ matchId: "demo" });
    await Chat.deleteMany({ matchId: "demo" });

    await Match.findOneAndUpdate(
      { matchId: "demo" },
      {
        status: "live",
        currentInnings: 1,
        battingTeam: "IND",
        bowlingTeam: "AUS",
      },
    );

    console.log("Demo match reset successfully!");
  } catch (error) {
    console.error("Reset Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

resetDemo();

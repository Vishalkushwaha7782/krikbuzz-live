import dotenv from "dotenv";
import connectDB from "./config/db.js";
import Match from "./models/Match.js";

dotenv.config();

const seedMatch = async () => {
  try {
    await connectDB();

    // Check whether demo match already exists
    const existingMatch = await Match.findOne({ matchId: "demo" });

    if (existingMatch) {
      console.log("Demo match already exists:", existingMatch.matchId);
      process.exit(0);
    }

    // Create demo match
    const match = await Match.create({
      matchId: "demo",

      teamA: {
        name: "India",
        shortName: "IND",
      },

      teamB: {
        name: "Australia",
        shortName: "AUS",
      },

      format: "T20",
      venue: "Demo Cricket Stadium",
      status: "live",
      currentInnings: 1,
      battingTeam: "IND",
      bowlingTeam: "AUS",
    });

    console.log("Demo match created successfully!");
    console.log(match);

    process.exit(0);
  } catch (error) {
    console.error("Seed Match Error:", error.message);
    process.exit(1);
  }
};

seedMatch();

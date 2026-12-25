import Ball from "../models/Ball.js";
import Match from "../models/Match.js";

// Get all balls after a particular sequence number
export const getBalls = async (req, res) => {
  try {
    const { id } = req.params;
    const since = Number(req.query.since ?? 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid sequence number",
      });
    }

    const balls = await Ball.find({
      matchId: id,
      seq: { $gt: since },
    }).sort({ seq: 1 });

    return res.status(200).json({
      success: true,
      count: balls.length,
      balls,
    });
  } catch (error) {
    console.error("Get Balls Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch balls",
    });
  }
};

// Get live scoreboard
export const getMatchScore = async (req, res) => {
  try {
    const { id } = req.params;

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    const balls = await Ball.find({
      matchId: id,
      innings: match.currentInnings,
    });

    const totalRuns = balls.reduce((total, ball) => total + ball.runs, 0);

    const totalWickets = balls.filter((ball) => ball.wicket).length;

    const legalBalls = balls.filter((ball) => ball.isLegal).length;

    return res.status(200).json({
      success: true,
      score: {
        matchId: id,
        innings: match.currentInnings,
        runs: totalRuns,
        wickets: totalWickets,
        legalBalls,
        overs: `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`,
      },
    });
  } catch (error) {
    console.error("Score Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch scoreboard",
    });
  }
};

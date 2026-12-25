import Prediction from "../models/Prediction.js";
import Match from "../models/Match.js";
import Ball from "../models/Ball.js";

// Convert total runs into a prediction bucket
const getBucket = (runs) => {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
};

// Calculate points for a prediction
const calculatePoints = (predictedBucket, actualBucket) => {
  const buckets = ["0-5", "6-10", "11+"];

  if (predictedBucket === actualBucket) return 10;

  const predictedIndex = buckets.indexOf(predictedBucket);
  const actualIndex = buckets.indexOf(actualBucket);

  return Math.abs(predictedIndex - actualIndex) === 1 ? 3 : 0;
};

// Score predictions after an over is completed
export const scoreOverPredictions = async (matchId, innings, over) => {
  try {
    const balls = await Ball.find({
      matchId,
      innings,
      over,
    });

    // Do not score until six legal balls are completed
    const legalBalls = balls.filter((ball) => ball.isLegal).length;

    if (legalBalls < 6) return;

    const totalRuns = balls.reduce((total, ball) => total + ball.runs, 0);
    const actualBucket = getBucket(totalRuns);

    const predictions = await Prediction.find({
      matchId,
      innings,
      over,
      scored: false,
    });

    for (const prediction of predictions) {
      prediction.points = calculatePoints(prediction.bucket, actualBucket);

      prediction.scored = true;

      await prediction.save();
    }

    console.log(
      `Over ${over} completed | Actual runs: ${totalRuns} | Predictions scored: ${predictions.length}`,
    );
  } catch (error) {
    console.error("Prediction Scoring Error:", error.message);
  }
};

// Submit a prediction
export const submitPrediction = async (req, res) => {
  try {
    const { id } = req.params;
    const { innings, over, bucket } = req.body;

    const validBuckets = ["0-5", "6-10", "11+"];

    if (
      !Number.isInteger(innings) ||
      innings < 1 ||
      innings > 2 ||
      !Number.isInteger(over) ||
      over < 0 ||
      !validBuckets.includes(bucket)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid prediction details",
      });
    }

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    if (innings !== match.currentInnings) {
      return res.status(400).json({
        success: false,
        message: "Invalid innings",
      });
    }

    const legalBalls = await Ball.countDocuments({
      matchId: id,
      innings,
      isLegal: true,
    });

    const completedOvers = Math.floor(legalBalls / 6);

    const predictionOver =
      legalBalls % 6 === 0 ? completedOvers : completedOvers + 1;

    if (over !== predictionOver) {
      return res.status(400).json({
        success: false,
        message: `Prediction is only open for over ${predictionOver}`,
      });
    }

    const prediction = await Prediction.create({
      matchId: id,
      userId: req.user._id,
      innings,
      over,
      bucket,
    });

    return res.status(201).json({
      success: true,
      message: "Prediction submitted successfully",
      prediction,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already predicted for this over",
      });
    }

    console.error("Prediction Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit prediction",
    });
  }
};

// Get match leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    const { id } = req.params;

    const leaderboard = await Prediction.aggregate([
      { $match: { matchId: id } },
      {
        $group: {
          _id: "$userId",
          totalPoints: { $sum: "$points" },
          predictionsCount: { $sum: 1 },
        },
      },
      { $sort: { totalPoints: -1 } },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          totalPoints: 1,
          predictionsCount: 1,
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch leaderboard",
    });
  }
};

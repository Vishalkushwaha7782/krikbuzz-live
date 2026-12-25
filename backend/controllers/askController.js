import Match from "../models/Match.js";
import Ball from "../models/Ball.js";

export const askMatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { question } = req.body;

    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const match = await Match.findOne({ matchId: id });

    if (!match) {
      return res.status(404).json({
        success: false,
        message: "Match not found",
      });
    }

    const innings = match.currentInnings;

    const balls = await Ball.find({
      matchId: id,
      innings,
    }).sort({ seq: 1 });

    const totalRuns = balls.reduce((total, ball) => total + ball.runs, 0);

    const wickets = balls.filter((ball) => ball.wicket).length;

    const legalBalls = balls.filter((ball) => ball.isLegal).length;

    const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

    const lastBall = balls[balls.length - 1];

    const q = question.toLowerCase().trim();

    let answer;

    if (q.includes("last ball")) {
      answer = lastBall
        ? `Last ball: ${lastBall.runs} runs. ${lastBall.commentary}`
        : "No ball has been recorded in this innings yet.";
    } else if (q.includes("score") || q.includes("run")) {
      answer = `Current score: ${totalRuns}/${wickets} in ${overs} overs.`;
    } else if (q.includes("wicket")) {
      answer = `${wickets} wickets have fallen in the current innings.`;
    } else if (q.includes("over")) {
      answer = `${overs} overs completed in the current innings.`;
    } else if (q.includes("team") || q.includes("batting")) {
      answer = `Current batting team: ${match.battingTeam}.`;
    } else {
      answer = "I don't have enough match data to answer that question.";
    }

    return res.status(200).json({
      success: true,
      question,
      answer,
      dataSource: "MongoDB match data",
    });
  } catch (error) {
    console.error("Ask Match Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to process question",
    });
  }
};

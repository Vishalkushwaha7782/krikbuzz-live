import { scoreOverPredictions } from "../controllers/predictionController.js";
import { broadcastBall } from "../websocket/wsServer.js";
import Ball from "../models/Ball.js";
import Match from "../models/Match.js";

const generateCommentary = (runs, wicket, over, deliveryNumber) => {
  if (wicket) {
    return `OUT! A wicket falls in over ${over}.${deliveryNumber}.`;
  }

  if (runs === 6) {
    return `SIX! What a massive hit! ${runs} runs from the delivery.`;
  }

  if (runs === 4) {
    return `FOUR! Beautiful boundary! ${runs} runs scored.`;
  }

  if (runs === 0) {
    return `Dot ball! The bowler keeps the batter quiet.`;
  }

  return `${runs} run(s) taken in over ${over}.${deliveryNumber}.`;
};

let isRunning = false;

const MAX_OVERS = 20;
const MAX_WICKETS = 10;

// Generate one new cricket ball
const generateBall = async () => {
  try {
    const match = await Match.findOne({ matchId: "demo" });

    if (!match || match.status === "completed") {
      isRunning = false;
      return;
    }

    const innings = match.currentInnings;

    // Get legal balls and wickets in current innings
    const inningsBalls = await Ball.find({
      matchId: "demo",
      innings,
    });

    const legalBalls = inningsBalls.filter((ball) => ball.isLegal).length;

    const wickets = inningsBalls.filter((ball) => ball.wicket).length;

    // Check whether current innings has ended
    if (legalBalls >= MAX_OVERS * 6 || wickets >= MAX_WICKETS) {
      if (innings === 1) {
        // Start second innings
        match.currentInnings = 2;

        const previousBattingTeam = match.battingTeam;

        match.battingTeam = match.bowlingTeam;
        match.bowlingTeam = previousBattingTeam;

        await match.save();

        console.log("First innings completed!");
        console.log("Second innings started!");

        return;
      }

      // Both innings completed
      match.status = "completed";
      await match.save();

      isRunning = false;

      console.log("Match completed!");
      return;
    }

    // Get latest ball for global sequence number
    const lastBall = await Ball.findOne({
      matchId: "demo",
    }).sort({ seq: -1 });

    const seq = lastBall ? lastBall.seq + 1 : 1;

    // Calculate over and delivery for current innings
    const over = Math.floor(legalBalls / 6);
    const deliveryNumber = (legalBalls % 6) + 1;

    // Generate random runs
    const possibleRuns = [0, 1, 2, 3, 4, 6];

    const batsmanRuns =
      possibleRuns[Math.floor(Math.random() * possibleRuns.length)];

    // Generate occasional wickets
    const wicket = Math.random() < 0.05;

    // Create ball in MongoDB
    const ball = await Ball.create({
      matchId: "demo",
      seq,
      innings,
      over,
      deliveryNumber,
      batsman: "Batsman",
      bowler: "Bowler",
      runs: wicket ? 0 : batsmanRuns,
      batsmanRuns: wicket ? 0 : batsmanRuns,
      extras: 0,
      extraType: "none",
      isLegal: true,
      wicket,
      wicketType: wicket ? "bowled" : null,
      dismissedPlayer: wicket ? "Batsman" : null,
      commentary: generateCommentary(
        wicket ? 0 : batsmanRuns,
        wicket,
        over,
        deliveryNumber,
      ),
    });

    // Broadcast ball to connected WebSocket clients
    broadcastBall("demo", ball);

    // Score predictions when an over is completed
    const updatedLegalBalls = legalBalls + (ball.isLegal ? 1 : 0);

    if (updatedLegalBalls % 6 === 0) {
      await scoreOverPredictions("demo", innings, over);
    }

    console.log(
      `Innings ${innings} | Ball ${ball.seq} | Over ${ball.over}.${ball.deliveryNumber} | Runs: ${ball.runs}`,
    );
  } catch (error) {
    console.error("Ball Simulator Error:", error.message);
  }
};

// Start simulator
export const startBallSimulator = async () => {
  if (isRunning) return;

  isRunning = true;

  console.log("Ball Simulator Started");

  const runNextBall = async () => {
    if (!isRunning) return;

    await generateBall();

    if (isRunning) {
      setTimeout(runNextBall, 3000);
    }
  };

  runNextBall();
};

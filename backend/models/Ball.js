import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true,
    },

    seq: {
      type: Number,
      required: true,
    },

    innings: {
      type: Number,
      required: true,
      min: 1,
      max: 2,
    },

    over: {
      type: Number,
      required: true,
    },

    deliveryNumber: {
      type: Number,
      required: true,
    },

    batsman: {
      type: String,
      default: "Batsman",
    },

    bowler: {
      type: String,
      default: "Bowler",
    },

    runs: {
      type: Number,
      default: 0,
      min: 0,
    },

    batsmanRuns: {
      type: Number,
      default: 0,
      min: 0,
    },

    extras: {
      type: Number,
      default: 0,
      min: 0,
    },

    extraType: {
      type: String,
      enum: ["none", "wide", "no-ball", "bye", "leg-bye"],
      default: "none",
    },

    isLegal: {
      type: Boolean,
      default: true,
    },

    wicket: {
      type: Boolean,
      default: false,
    },

    wicketType: {
      type: String,
      default: null,
    },

    dismissedPlayer: {
      type: String,
      default: null,
    },

    commentary: {
      type: String,
      default: "Commentary pending...",
    },
  },
  {
    timestamps: true,
  },
);

// Every sequence number must be unique within a match.
ballSchema.index({ matchId: 1, seq: 1 }, { unique: true });

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;

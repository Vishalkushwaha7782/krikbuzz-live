import { WebSocketServer, WebSocket } from "ws";
import Ball from "../models/Ball.js";

let wss;

// Store connected clients by match ID
const clients = new Map();

// Initialize WebSocket server
export const initializeWebSocket = (server) => {
  wss = new WebSocketServer({
    server,
    path: "/ws",
  });

  console.log("WebSocket Server Initialized");

  wss.on("connection", async (ws, req) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const matchId = url.searchParams.get("matchId");
      const sinceValue = url.searchParams.get("since") || "0";
      const since = Number(sinceValue);

      if (!matchId || !Number.isSafeInteger(since) || since < 0) {
        ws.close(1008, "Invalid matchId or sequence number");
        return;
      }

      // Create a client group for this match
      if (!clients.has(matchId)) {
        clients.set(matchId, new Set());
      }

      const matchClients = clients.get(matchId);
      const client = {
        ws,
        buffering: true,
        pending: [],
      };

      matchClients.add(client);

      console.log(`Client connected to match: ${matchId}`);

      // Replay previously missed balls
      const missedBalls = await Ball.find({
        matchId,
        seq: { $gt: since },
      }).sort({ seq: 1 });

      let lastSeq = since;

      for (const ball of missedBalls) {
        if (ws.readyState !== WebSocket.OPEN) return;

        ws.send(
          JSON.stringify({
            type: "ball",
            seq: ball.seq,
            ball,
          }),
        );

        lastSeq = ball.seq;
      }

      // Send new balls received during replay
      client.pending.sort((a, b) => a.seq - b.seq);

      for (const event of client.pending) {
        if (event.seq > lastSeq && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(event));
          lastSeq = event.seq;
        }
      }

      client.pending = [];
      client.buffering = false;
    } catch (error) {
      console.error("WebSocket Connection Error:", error.message);
      ws.close(1011, "Server error");
    }

    ws.on("close", () => {
      const url = new URL(req.url, "http://localhost");
      const matchId = url.searchParams.get("matchId");

      const matchClients = clients.get(matchId);

      if (matchClients) {
        for (const client of matchClients) {
          if (client.ws === ws) {
            matchClients.delete(client);
            break;
          }
        }

        if (matchClients.size === 0) {
          clients.delete(matchId);
        }
      }

      console.log("WebSocket client disconnected");
    });
  });
};

// Broadcast a new ball to all connected clients
export const broadcastBall = (matchId, ball) => {
  const matchClients = clients.get(matchId);

  if (!matchClients) return;

  const event = {
    type: "ball",
    seq: ball.seq,
    ball,
  };

  for (const client of matchClients) {
    if (client.ws.readyState !== WebSocket.OPEN) continue;

    if (client.buffering) {
      client.pending.push(event);
    } else {
      client.ws.send(JSON.stringify(event));
    }
  }
};

// Broadcast chat message to all connected users of a match
export const broadcastChat = (matchId, chat) => {
  const matchClients = clients.get(matchId);

  if (!matchClients) return;

  const event = {
    type: "chat",
    chat,
  };

  for (const client of matchClients) {
    if (client.ws.readyState !== WebSocket.OPEN) continue;

    client.ws.send(JSON.stringify(event));
  }
};

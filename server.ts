import { createRequestHandler } from "@remix-run/express";
import { installGlobals } from "@remix-run/node";
import compression from "compression";
import express from "express";
import morgan from "morgan";
import { WebSocketServer } from "ws";
import * as http from "http";
import { nanoid } from "nanoid";
import { z } from "zod";

// This is a custom server for Remix that integrates a WebSocket server for the Uno game.
// It handles both HTTP requests for Remix and WebSocket connections for real-time game updates.

installGlobals();

const app = express();
const httpServer = http.createServer(app);
const wss = new WebSocketServer({ server: httpServer });

// Store active games and connected clients
interface Game {
  id: string;
  players: Map<string, WebSocket>; // playerId -> WebSocket
  state: any; // This will be the Uno game state
}

const games = new Map<string, Game>(); // gameId -> Game

wss.on("connection", (ws, req) => {
  const url = new URL(req.url || "/", `http://${req.headers.host}`);
  const gameId = url.searchParams.get("gameId");
  const playerId = url.searchParams.get("playerId");

  if (!gameId || !playerId) {
    ws.close(1008, "Missing gameId or playerId");
    return;
  }

  if (!games.has(gameId)) {
    games.set(gameId, { id: gameId, players: new Map(), state: {} });
    console.log(`Game ${gameId} created.`);
  }

  const game = games.get(gameId)!;
  game.players.set(playerId, ws);
  console.log(`Player ${playerId} joined game ${gameId}. Total players: ${game.players.size}`);

  // Send initial game state to the new player
  ws.send(JSON.stringify({ type: "gameState", state: game.state }));

  ws.on("message", (message) => {
    console.log(`Received message from ${playerId} in game ${gameId}: ${message}`);
    try {
      const parsedMessage = JSON.parse(message.toString());
      // Handle game logic based on message type
      // For now, just echo to all players in the game
      game.players.forEach((playerWs, pId) => {
        if (playerWs.readyState === WebSocket.OPEN) {
          playerWs.send(JSON.stringify({
            type: "gameUpdate",
            sender: playerId,
            payload: parsedMessage,
          }));
        }
      });
    } catch (error) {
      console.error("Failed to parse WebSocket message:", error);
    }
  });

  ws.on("close", () => {
    game.players.delete(playerId);
    console.log(`Player ${playerId} left game ${gameId}. Remaining players: ${game.players.size}`);
    if (game.players.size === 0) {
      games.delete(gameId);
      console.log(`Game ${gameId} closed as all players left.`);
    }
  });

  ws.on("error", (error) => {
    console.error(`WebSocket error for player ${playerId} in game ${gameId}:`, error);
  });
});

app.use(compression());
app.use(morgan("tiny"));
app.use(express.static("public", { maxAge: "1h" }));
app.use(express.static("public/build", { immutable: true, maxAge: "1y" }));

app.all(
  "*",
  createRequestHandler({
    build: () => import("./build/server/index.js"),
    mode: process.env.NODE_ENV,
  })
);

const port = process.env.PORT || 3000;
httpServer.listen(port, () => {
  console.log(`Express server listening on port ${port}`);
  console.log(`WebSocket server running on ws://localhost:${port}`);
});

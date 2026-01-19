import { useEffect, useRef, useState, useCallback } from "react";
import { nanoid } from "nanoid";
import type { GameState, WebSocketMessage } from "./types";

interface WebSocketHook {
  sendMessage: (message: any) => void;
  gameState: GameState | null;
  isConnected: boolean;
  error: string | null;
  playerId: string;
  gameId: string;
}

export function useWebSocket(initialGameId?: string): WebSocketHook {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const playerId = useRef(nanoid()).current;
  const gameId = useRef(initialGameId || nanoid()).current;

  const sendMessage = useCallback((message: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(message));
    } else {
      console.warn("WebSocket not connected. Message not sent:", message);
    }
  }, []);

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const host = window.location.host;
    const url = `${protocol}://${host}?gameId=${gameId}&playerId=${playerId}`;

    ws.current = new WebSocket(url);

    ws.current.onopen = () => {
      console.log("WebSocket connected");
      setIsConnected(true);
      setError(null);
      // Send a message to join/create the game on the server
      sendMessage({ type: initialGameId ? "joinGame" : "createGame", gameId, playerId, playerName: `Player ${playerId.substring(0, 4)}` });
    };

    ws.current.onmessage = (event) => {
      const message: WebSocketMessage = JSON.parse(event.data);
      console.log("Received message:", message);
      if (message.type === "gameState") {
        setGameState(message.state);
      } else if (message.type === "gameUpdate") {
        // Handle game updates, e.g., update local state based on payload
        // For a real game, this would involve applying the payload to the current gameState
        // For now, we'll just log it and expect the server to send full state updates
        console.log("Game update received:", message.payload);
      } else if (message.type === "error") {
        setError(message.message);
      }
    };

    ws.current.onclose = (event) => {
      console.log("WebSocket disconnected:", event.code, event.reason);
      setIsConnected(false);
      setGameState(null);
      if (event.code !== 1000) { // 1000 is normal closure
        setError(`Disconnected: ${event.reason || 'Unknown error'}`);
      }
    };

    ws.current.onerror = (event) => {
      console.error("WebSocket error:", event);
      setError("WebSocket connection error.");
    };

    return () => {
      ws.current?.close();
    };
  }, [gameId, playerId, sendMessage, initialGameId]);

  return { sendMessage, gameState, isConnected, error, playerId, gameId };
}

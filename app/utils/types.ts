// Shared types for Uno game
export type CardColor = "red" | "green" | "blue" | "yellow" | "wild";
export type CardValue =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "skip"
  | "reverse"
  | "draw2"
  | "wild"
  | "wildDraw4";

export interface UnoCard {
  id: string;
  color: CardColor;
  value: CardValue;
}

export interface Player {
  id: string;
  name: string;
  hand: UnoCard[];
}

export interface GameState {
  id: string;
  players: Player[];
  currentPlayerId: string;
  deck: UnoCard[];
  discardPile: UnoCard[];
  direction: 1 | -1; // 1 for clockwise, -1 for counter-clockwise
  status: "waiting" | "playing" | "finished";
  winnerId: string | null;
  currentColor: CardColor | null; // For wild cards
}

// WebSocket message types
export type WebSocketMessage =
  | { type: "gameState"; state: GameState }
  | { type: "gameUpdate"; sender: string; payload: any }
  | { type: "joinGame"; gameId: string; playerId: string; playerName: string }
  | { type: "createGame"; gameId: string; playerId: string; playerName: string }
  | { type: "playCard"; cardId: string; chosenColor?: CardColor }
  | { type: "drawCard" }
  | { type: "sayUno" }
  | { type: "challenge" }
  | { type: "error"; message: string };

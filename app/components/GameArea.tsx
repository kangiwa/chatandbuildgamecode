import React, { useState } from "react";
import type { GameState, UnoCard, CardColor } from "~/utils/types";
import { Card, DrawPile, DiscardPile } from "./Card";
import { Hand } from "./Hand";

interface GameAreaProps {
  gameState: GameState;
  playerId: string;
  sendMessage: (message: any) => void;
}

export const GameArea: React.FC<GameAreaProps> = ({ gameState, playerId, sendMessage }) => {
  const currentPlayer = gameState.players.find((p) => p.id === playerId);
  const isCurrentPlayerTurn = gameState.currentPlayerId === playerId;
  const topDiscardCard = gameState.discardPile[gameState.discardPile.length - 1];
  const [chosenWildColor, setChosenWildColor] = useState<CardColor | null>(null);

  if (!currentPlayer) {
    return <div className="text-red-500">Error: Current player not found in game state.</div>;
  }

  const handlePlayCard = (card: UnoCard) => {
    if (!isCurrentPlayerTurn) {
      alert("It's not your turn!");
      return;
    }

    // Basic validation (more comprehensive validation on server)
    const canPlay = (
      card.color === "wild" ||
      card.color === (gameState.currentColor || topDiscardCard.color) ||
      card.value === topDiscardCard.value
    );

    if (!canPlay) {
      alert("You cannot play this card!");
      return;
    }

    if (card.color === "wild" && !chosenWildColor) {
      // Prompt for color if it's a wild card
      // For now, we'll use a simple prompt, but a UI modal would be better
      const color = prompt("Choose a color (red, green, blue, yellow):");
      if (color && ["red", "green", "blue", "yellow"].includes(color.toLowerCase())) {
        setChosenWildColor(color.toLowerCase() as CardColor);
        sendMessage({ type: "playCard", cardId: card.id, chosenColor: color.toLowerCase() });
      } else {
        alert("Invalid color chosen for wild card.");
      }
    } else {
      sendMessage({ type: "playCard", cardId: card.id, chosenColor: chosenWildColor });
      setChosenWildColor(null); // Reset after playing
    }
  };

  const handleDrawCard = () => {
    if (!isCurrentPlayerTurn) {
      alert("It's not your turn to draw!");
      return;
    }
    sendMessage({ type: "drawCard" });
  };

  const handleSayUno = () => {
    sendMessage({ type: "sayUno" });
  };

  const handleChallenge = () => {
    sendMessage({ type: "challenge" });
  };

  return (
    <div className="flex flex-col items-center p-6 bg-gray-900 min-h-screen text-white">
      <h1 className="text-4xl font-extrabold mb-6 text-yellow-400">UNO Game</h1>

      {gameState.status === "waiting" && (
        <p className="text-xl mb-4">Waiting for more players...</p>
      )}
      {gameState.status === "finished" && (
        <div className="text-center mb-6">
          <h2 className="text-5xl font-bold text-green-500 mb-4">Game Over!</h2>
          <p className="text-3xl">Winner: {gameState.players.find(p => p.id === gameState.winnerId)?.name}</p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-8 w-full max-w-6xl mb-8">
        {/* Player List */}
        <div className="col-span-1 bg-gray-800 p-4 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-blue-400">Players</h2>
          <ul>
            {gameState.players.map((player) => (
              <li
                key={player.id}
                className={`flex justify-between items-center py-2 px-3 mb-2 rounded-md
                  ${player.id === gameState.currentPlayerId ? "bg-blue-600 font-bold" : "bg-gray-700"}
                  ${player.id === playerId ? "border-2 border-yellow-400" : ""}`}
              >
                <span>{player.name}</span>
                <span>Cards: {player.hand.length}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Game Board */}
        <div className="col-span-2 flex flex-col items-center justify-center bg-gray-800 p-6 rounded-lg shadow-lg">
          <div className="flex items-center gap-8 mb-8">
            <DrawPile onClick={handleDrawCard} />
            {topDiscardCard && <DiscardPile card={topDiscardCard} />}
          </div>
          {gameState.currentColor && gameState.currentColor !== "wild" && (
            <p className={`text-2xl font-bold mb-4 p-2 rounded-md ${colorClasses[gameState.currentColor]}`}>
              Current Color: {gameState.currentColor.toUpperCase()}
            </p>
          )}
          <p className="text-xl mb-4">
            Turn: <span className="font-bold text-yellow-300">{gameState.players.find(p => p.id === gameState.currentPlayerId)?.name}</span>
          </p>
          <p className="text-lg mb-6">
            Direction: {gameState.direction === 1 ? "Clockwise" : "Counter-Clockwise"}
          </p>

          <div className="flex gap-4">
            <button
              onClick={handleSayUno}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              Say UNO!
            </button>
            <button
              onClick={handleChallenge}
              className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Challenge
            </button>
          </div>
        </div>
      </div>

      {/* Player's Hand */}
      <div className="w-full max-w-6xl">
        <h2 className="text-2xl font-semibold mb-4 text-green-400">Your Hand ({currentPlayer.hand.length} cards)</h2>
        <Hand
          cards={currentPlayer.hand}
          onCardPlay={handlePlayCard}
          isCurrentPlayer={isCurrentPlayerTurn}
          topDiscardCard={topDiscardCard}
          currentColor={gameState.currentColor}
        />
      </div>
    </div>
  );
};

const colorClasses: Record<CardColor, string> = {
  red: "bg-red-500",
  green: "bg-green-500",
  blue: "bg-blue-500",
  yellow: "bg-yellow-500",
  wild: "bg-gray-500", // Should not be displayed as current color
};

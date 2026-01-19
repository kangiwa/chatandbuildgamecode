import React, { useState } from "react";
import { nanoid } from "nanoid";

interface LobbyProps {
  onJoinGame: (gameId: string, playerId: string, playerName: string) => void;
  onCreateGame: (gameId: string, playerId: string, playerName: string) => void;
  playerId: string;
}

export const Lobby: React.FC<LobbyProps> = ({ onJoinGame, onCreateGame, playerId }) => {
  const [gameIdInput, setGameIdInput] = useState("");
  const [playerNameInput, setPlayerNameInput] = useState(`Player ${playerId.substring(0, 4)}`);

  const handleCreateGame = () => {
    const newGameId = nanoid(6); // Generate a short, unique game ID
    onCreateGame(newGameId, playerId, playerNameInput);
  };

  const handleJoinGame = () => {
    if (gameIdInput.trim()) {
      onJoinGame(gameIdInput.trim(), playerId, playerNameInput);
    } else {
      alert("Please enter a Game ID to join.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
      <h1 className="text-5xl font-extrabold mb-8 text-yellow-400">UNO Lobby</h1>

      <div className="bg-gray-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <div className="mb-6">
          <label htmlFor="playerName" className="block text-lg font-medium text-gray-300 mb-2">
            Your Name:
          </label>
          <input
            type="text"
            id="playerName"
            value={playerNameInput}
            onChange={(e) => setPlayerNameInput(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-lg focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter your name"
          />
        </div>

        <div className="flex flex-col gap-4 mb-8">
          <button
            onClick={handleCreateGame}
            className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold text-xl hover:bg-green-700 transition-colors shadow-md"
          >
            Create New Game
          </button>
        </div>

        <div className="border-t border-gray-700 pt-8">
          <h2 className="text-2xl font-semibold mb-4 text-blue-400">Join Existing Game</h2>
          <div className="mb-4">
            <label htmlFor="gameId" className="block text-lg font-medium text-gray-300 mb-2">
              Game ID:
            </label>
            <input
              type="text"
              id="gameId"
              value={gameIdInput}
              onChange={(e) => setGameIdInput(e.target.value)}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md text-lg focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter Game ID"
            />
          </div>
          <button
            onClick={handleJoinGame}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold text-xl hover:bg-blue-700 transition-colors shadow-md"
          >
            Join Game
          </button>
        </div>
      </div>
    </div>
  );
};

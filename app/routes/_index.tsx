import React, { useState, useEffect } from "react";
import type { MetaFunction } from "@remix-run/node";
import { useWebSocket } from "~/utils/ws.client";
import { Lobby } from "~/components/Lobby";
import { GameArea } from "~/components/GameArea";
import { nanoid } from "nanoid";

export const meta: MetaFunction = () => {
  const title = "Multiplayer Uno Game";
  const description = "Play Uno with your friends online!";
  return [
    { title: `${title} - Built with ChatAndBuild` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} - Built with ChatAndBuild` },
    { property: "og:description", content: description },
    { property: "og:image", content: "https://cdn.chatandbuild.com/images/preview.png" },
    { name: "keywords", content: `no-code, app builder, conversation-driven development, game, Uno, multiplayer, Typescript, React, Remix` },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: `${title} - Built with ChatAndBuild` },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: "https://cdn.chatandbuild.com/images/preview.png" },
    { name: "twitter:site", content: "@chatandbuild" },
  ];
};

export default function Index() {
  const [currentGameId, setCurrentGameId] = useState<string | undefined>(undefined);
  const [playerName, setPlayerName] = useState<string>("");
  const { sendMessage, gameState, isConnected, error, playerId, gameId } = useWebSocket(currentGameId);

  useEffect(() => {
    if (currentGameId && !playerName) {
      // If a game ID is set but player name isn't, it means we're trying to join
      // but the player name might not have been set yet.
      // This is a simple way to ensure player name is set before joining.
      // In a real app, you'd manage player identity more robustly.
      setPlayerName(`Player ${playerId.substring(0, 4)}`);
    }
  }, [currentGameId, playerId, playerName]);

  const handleCreateGame = (newGameId: string, pId: string, pName: string) => {
    setCurrentGameId(newGameId);
    setPlayerName(pName);
    // The useWebSocket hook will automatically connect to this new gameId
    // and send the createGame message.
    console.log(`Creating game ${newGameId} as ${pName}`);
  };

  const handleJoinGame = (joinGameId: string, pId: string, pName: string) => {
    setCurrentGameId(joinGameId);
    setPlayerName(pName);
    // The useWebSocket hook will automatically connect to this gameId
    // and send the joinGame message.
    console.log(`Joining game ${joinGameId} as ${pName}`);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-900 text-white text-2xl">
        Error: {error}
        <button onClick={() => window.location.reload()} className="ml-4 px-4 py-2 bg-red-700 rounded">
          Reload
        </button>
      </div>
    );
  }

  if (!isConnected && currentGameId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900 text-white text-2xl">
        Connecting to game {currentGameId}...
      </div>
    );
  }

  if (!currentGameId || !gameState) {
    return (
      <Lobby
        onJoinGame={handleJoinGame}
        onCreateGame={handleCreateGame}
        playerId={playerId}
      />
    );
  }

  return (
    <GameArea
      gameState={gameState}
      playerId={playerId}
      sendMessage={sendMessage}
    />
  );
}

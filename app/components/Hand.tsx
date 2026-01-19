import React from "react";
import type { UnoCard } from "~/utils/types";
import { Card } from "./Card";

interface HandProps {
  cards: UnoCard[];
  onCardPlay: (card: UnoCard) => void;
  isCurrentPlayer: boolean;
  topDiscardCard: UnoCard;
  currentColor: UnoCard["color"] | null;
}

export const Hand: React.FC<HandProps> = ({
  cards,
  onCardPlay,
  isCurrentPlayer,
  topDiscardCard,
  currentColor,
}) => {
  const canPlayCard = (card: UnoCard) => {
    if (!isCurrentPlayer) return false;
    if (card.color === "wild") return true;
    return (
      card.color === (currentColor || topDiscardCard.color) ||
      card.value === topDiscardCard.value
    );
  };

  return (
    <div className="flex flex-wrap justify-center gap-2 p-4 bg-gray-800 rounded-lg shadow-inner">
      {cards.length === 0 ? (
        <p className="text-gray-400 text-lg">Your hand is empty!</p>
      ) : (
        cards.map((card) => (
          <Card
            key={card.id}
            card={card}
            onClick={onCardPlay}
            isPlayable={canPlayCard(card)}
          />
        ))
      )}
    </div>
  );
};

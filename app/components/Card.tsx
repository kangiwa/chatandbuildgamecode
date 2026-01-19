import React from "react";
import type { UnoCard, CardColor } from "~/utils/types";

interface CardProps {
  card: UnoCard;
  onClick?: (card: UnoCard) => void;
  isPlayable?: boolean;
  className?: string;
}

const colorClasses: Record<CardColor, string> = {
  red: "bg-red-500",
  green: "bg-green-500",
  blue: "bg-blue-500",
  yellow: "bg-yellow-500",
  wild: "bg-gradient-to-br from-red-500 via-yellow-500 to-blue-500",
};

export const Card: React.FC<CardProps> = ({ card, onClick, isPlayable = false, className }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(card);
    }
  };

  const cardColorClass = colorClasses[card.color];
  const textColorClass = card.color === "wild" ? "text-white" : "text-white"; // All text white for contrast

  return (
    <button
      className={`relative w-20 h-32 rounded-lg shadow-md flex items-center justify-center text-2xl font-bold transform transition-all duration-150
        ${cardColorClass} ${textColorClass}
        ${isPlayable ? "cursor-pointer ring-4 ring-offset-2 ring-green-400 hover:scale-105" : "cursor-not-allowed opacity-70"}
        ${className || ""}`}
      onClick={handleClick}
      disabled={!isPlayable}
    >
      {card.value.toUpperCase()}
      {card.color === "wild" && (
        <span className="absolute bottom-1 right-1 text-xs opacity-80">WILD</span>
      )}
    </button>
  );
};

interface DrawPileProps {
  onClick: () => void;
  className?: string;
}

export const DrawPile: React.FC<DrawPileProps> = ({ onClick, className }) => {
  return (
    <button
      className={`relative w-20 h-32 rounded-lg shadow-md flex items-center justify-center text-2xl font-bold bg-gray-700 text-white
        cursor-pointer ring-4 ring-offset-2 ring-blue-400 hover:scale-105 transition-all duration-150
        ${className || ""}`}
      onClick={onClick}
    >
      UNO
      <span className="absolute text-sm bottom-1">Draw</span>
    </button>
  );
};

interface DiscardPileProps {
  card: UnoCard;
  className?: string;
}

export const DiscardPile: React.FC<DiscardPileProps> = ({ card, className }) => {
  const cardColorClass = colorClasses[card.color];
  const textColorClass = card.color === "wild" ? "text-white" : "text-white";

  return (
    <div
      className={`relative w-20 h-32 rounded-lg shadow-md flex items-center justify-center text-2xl font-bold
        ${cardColorClass} ${textColorClass}
        ${className || ""}`}
    >
      {card.value.toUpperCase()}
      {card.color === "wild" && (
        <span className="absolute bottom-1 right-1 text-xs opacity-80">WILD</span>
      )}
    </div>
  );
};

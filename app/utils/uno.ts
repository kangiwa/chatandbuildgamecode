import { nanoid } from "nanoid";
import type { CardColor, CardValue, UnoCard, GameState, Player } from "./types";

const COLORS: CardColor[] = ["red", "green", "blue", "yellow"];
const VALUES: CardValue[] = [
  "0",
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "skip",
  "reverse",
  "draw2",
];
const WILD_CARDS: CardValue[] = ["wild", "wildDraw4"];

export function createDeck(): UnoCard[] {
  const deck: UnoCard[] = [];

  // Numbered cards (0-9)
  COLORS.forEach((color) => {
    // One '0' card per color
    deck.push({ id: nanoid(), color, value: "0" });
    // Two of each '1' through '9' card per color
    for (let i = 1; i <= 9; i++) {
      deck.push({ id: nanoid(), color, value: String(i) as CardValue });
      deck.push({ id: nanoid(), color, value: String(i) as CardValue });
    }
  });

  // Action cards (Skip, Reverse, Draw Two)
  COLORS.forEach((color) => {
    VALUES.slice(10).forEach((value) => {
      deck.push({ id: nanoid(), color, value });
      deck.push({ id: nanoid(), color, value });
    });
  });

  // Wild cards (4 of each)
  WILD_CARDS.forEach((value) => {
    for (let i = 0; i < 4; i++) {
      deck.push({ id: nanoid(), color: "wild", value });
    }
  });

  return shuffleDeck(deck);
}

export function shuffleDeck(deck: UnoCard[]): UnoCard[] {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function dealCards(deck: UnoCard[], numPlayers: number, cardsPerPlayer: number = 7): Player[] {
  const players: Player[] = [];
  for (let i = 0; i < numPlayers; i++) {
    players.push({ id: nanoid(), name: `Player ${i + 1}`, hand: [] });
  }

  for (let i = 0; i < cardsPerPlayer; i++) {
    players.forEach((player) => {
      const card = deck.shift();
      if (card) {
        player.hand.push(card);
      }
    });
  }
  return players;
}

export function getInitialGameState(gameId: string, playerNames: string[]): GameState {
  let deck = createDeck();
  const players: Player[] = playerNames.map(name => ({ id: nanoid(), name, hand: [] }));

  // Deal 7 cards to each player
  for (let i = 0; i < 7; i++) {
    players.forEach(player => {
      const card = deck.shift();
      if (card) player.hand.push(card);
    });
  }

  // Draw initial discard card (must not be a wild card)
  let initialDiscard: UnoCard | undefined;
  do {
    initialDiscard = deck.shift();
    if (initialDiscard && initialDiscard.color === "wild") {
      deck.push(initialDiscard); // Put wild card back and reshuffle
      deck = shuffleDeck(deck);
    }
  } while (!initialDiscard || initialDiscard.color === "wild");

  return {
    id: gameId,
    players,
    currentPlayerId: players[0].id,
    deck,
    discardPile: [initialDiscard],
    direction: 1, // Clockwise
    status: "playing",
    winnerId: null,
    currentColor: initialDiscard.color,
  };
}

export function canPlayCard(
  card: UnoCard,
  topDiscard: UnoCard,
  currentColor: CardColor | null
): boolean {
  if (card.color === "wild") {
    return true; // Wild cards can always be played
  }
  // Match color or value
  return (
    card.color === (currentColor || topDiscard.color) ||
    card.value === topDiscard.value
  );
}

export function getNextPlayerId(
  players: Player[],
  currentPlayerId: string,
  direction: 1 | -1,
  skip: boolean = false
): string {
  const currentIndex = players.findIndex((p) => p.id === currentPlayerId);
  if (currentIndex === -1) return currentPlayerId; // Should not happen

  let nextIndex = currentIndex;
  if (skip) {
    nextIndex += direction * 2;
  } else {
    nextIndex += direction;
  }

  // Handle wrapping around the array
  nextIndex = (nextIndex + players.length) % players.length;
  return players[nextIndex].id;
}

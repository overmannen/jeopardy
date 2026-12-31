import { Team } from "../types";

export type SavedGameState = {
  teams: Team[];
  usedCards: string[];
};

const key = (gameId: string) => `jeopardy:${gameId}`;

export const loadGameState = (gameId: string): SavedGameState | null => {
  try {
    const raw = localStorage.getItem(key(gameId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedGameState;
    if (!Array.isArray(parsed.teams) || !Array.isArray(parsed.usedCards)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const saveGameState = (gameId: string, state: SavedGameState) => {
  try {
    localStorage.setItem(key(gameId), JSON.stringify(state));
  } catch (error) {
    console.error("Could not save game state", error);
  }
};

export const clearGameState = (gameId: string) => {
  localStorage.removeItem(key(gameId));
};

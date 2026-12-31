import { createContext, useContext } from "react";
import { Team } from "../../types";

export type GameContextType = {
  teams: Team[];
  adjustPoints: (teamIndex: number, delta: number) => void;
  /** Value of the last opened card, used by the +/- buttons in the points bar. */
  lastValue: number;
  setLastValue: (value: number) => void;
  usedCards: string[];
  setCardUsed: (cardId: string, used: boolean) => void;
};

export const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGameContext = (): GameContextType => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGameContext must be used within GameContext.Provider");
  }
  return context;
};

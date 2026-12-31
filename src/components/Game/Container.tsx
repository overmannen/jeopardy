import { JSX, useCallback, useMemo, useState } from "react";
import Category from "./Category";
import { PointsCounterContainer } from "./PointsCounterContainer";
import { GameContext } from "./GameContext";
import { Game, Team } from "../../types";

type ContainerProps = {
  game: Game;
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  usedCards: string[];
  setUsedCards: React.Dispatch<React.SetStateAction<string[]>>;
};

const Container = ({
  game,
  teams,
  setTeams,
  usedCards,
  setUsedCards,
}: ContainerProps): JSX.Element => {
  const [lastValue, setLastValue] = useState<number>(0);

  const adjustPoints = useCallback(
    (teamIndex: number, delta: number) => {
      setTeams((prev) =>
        prev.map((team, index) =>
          index === teamIndex ? { ...team, points: team.points + delta } : team
        )
      );
    },
    [setTeams]
  );

  const setCardUsed = useCallback(
    (cardId: string, used: boolean) => {
      setUsedCards((prev) => {
        const without = prev.filter((id) => id !== cardId);
        return used ? [...without, cardId] : without;
      });
    },
    [setUsedCards]
  );

  const contextValue = useMemo(
    () => ({ teams, adjustPoints, lastValue, setLastValue, usedCards, setCardUsed }),
    [teams, adjustPoints, lastValue, usedCards, setCardUsed]
  );

  return (
    <GameContext.Provider value={contextValue}>
      <h1 className="title">{game.name}</h1>
      <div className="container">
        {game.categories.map((category) => (
          <Category key={category.id} category={category} />
        ))}
      </div>
      <PointsCounterContainer />
    </GameContext.Provider>
  );
};

export default Container;

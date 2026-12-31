import { PointsCounter } from "./PointsCounter";
import { useGameContext } from "./GameContext";

export const PointsCounterContainer = () => {
  const { teams } = useGameContext();

  return (
    <div className="counter-container">
      {teams.map((_, index) => (
        <PointsCounter teamIndex={index} key={index} />
      ))}
    </div>
  );
};

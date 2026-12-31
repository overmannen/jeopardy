import { useGameContext } from "./GameContext";

type PointsCounterProps = {
  teamIndex: number;
};

export const PointsCounter = ({ teamIndex }: PointsCounterProps) => {
  const { teams, adjustPoints, lastValue } = useGameContext();
  const team = teams[teamIndex];

  return (
    <div className="counter">
      <h4>{team.name}</h4>
      <p>{team.points}$</p>
      <div className="value-button">
        <button className="add-button" onClick={() => adjustPoints(teamIndex, lastValue)}>
          +
        </button>
        <button className="remove-button" onClick={() => adjustPoints(teamIndex, -lastValue)}>
          -
        </button>
      </div>
    </div>
  );
};

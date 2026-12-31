import { JSX, useCallback, useState } from "react";
import { CardData } from "../../types";
import { FullscreenCard } from "./FullscreenCard";
import { useGameContext } from "./GameContext";

type CardProps = {
  card: CardData;
};

const Card = ({ card }: CardProps): JSX.Element => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const { usedCards, setCardUsed, setLastValue } = useGameContext();
  const isUsed = usedCards.includes(card.id);

  const handleClick = () => {
    if (isUsed) {
      setCardUsed(card.id, false);
    } else {
      setIsFullscreen(true);
      setLastValue(card.value);
    }
  };

  const close = useCallback(() => {
    setIsFullscreen(false);
    setCardUsed(card.id, true);
  }, [card.id, setCardUsed]);

  return (
    <>
      <div
        onClick={handleClick}
        className={`card${isUsed ? " used" : ""}`}
        title={isUsed ? "Klikk for å gjøre kortet tilgjengelig igjen" : undefined}
      >
        <p>{card.value}$</p>
      </div>

      {isFullscreen && <FullscreenCard card={card} onClose={close} />}
    </>
  );
};

export default Card;

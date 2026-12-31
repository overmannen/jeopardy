import { JSX, useEffect, useState } from "react";
import ReactDOM from "react-dom";
import { MdOutlineTransitEnterexit } from "react-icons/md";
import { CardData } from "../../types";
import { MediaView } from "./MediaView";
import { useGameContext } from "./GameContext";

type FullscreenCardProps = {
  card: CardData;
  onClose: () => void;
};

const isInteractive = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  ["BUTTON", "INPUT", "TEXTAREA", "VIDEO", "IFRAME"].includes(target.tagName);

export const FullscreenCard = ({ card, onClose }: FullscreenCardProps): JSX.Element => {
  const [showAnswer, setShowAnswer] = useState(false);
  const { teams, adjustPoints } = useGameContext();

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "Enter" && !isInteractive(e.target)) {
        e.preventDefault();
        setShowAnswer((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "auto";
    };
  }, [onClose]);

  const hasContent = card.question || card.media;

  return ReactDOM.createPortal(
    <div className="fullscreen-card">
      <button className="fullscreen-close" onClick={onClose} aria-label="Lukk kort">
        <MdOutlineTransitEnterexit />
      </button>

      <div className="fullscreen-value">{card.value}$</div>

      <div className="fullscreen-body">
        {card.question && <p className="fullscreen-question">{card.question}</p>}
        {card.media && <MediaView media={card.media} className="fullscreen-media" />}
        {!hasContent && <p className="fullscreen-question">{card.value}$</p>}

        {card.answer && (
          <div className="fullscreen-answer-area">
            {showAnswer ? (
              <p className="fullscreen-answer">{card.answer}</p>
            ) : (
              <button
                className="show-answer-button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setShowAnswer(true)}
              >
                Vis svar (Enter)
              </button>
            )}
          </div>
        )}
      </div>

      {teams.length > 0 && (
        <div className="fullscreen-teams">
          {teams.map((team, index) => (
            <div className="fullscreen-team" key={index}>
              <span className="fullscreen-team-name">{team.name}</span>
              <span className="fullscreen-team-points">{team.points}$</span>
              <div className="value-button">
                <button
                  className="add-button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => adjustPoints(index, card.value)}
                >
                  +{card.value}
                </button>
                <button
                  className="remove-button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => adjustPoints(index, -card.value)}
                >
                  −{card.value}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>,
    document.body
  );
};

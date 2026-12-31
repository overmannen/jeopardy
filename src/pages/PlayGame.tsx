import { Link, useParams } from "react-router-dom";
import { JSX, useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useAuthState } from "react-firebase-hooks/auth";
import Container from "../components/Game/Container";
import { Options } from "../components/Options";
import { auth, db } from "../firebase/config";
import { Game, Team } from "../types";
import { normalizeGame } from "../utils/game";
import {
  clearGameState,
  loadGameState,
  saveGameState,
  SavedGameState,
} from "../utils/gameState";

export const PlayGame = (): JSX.Element => {
  const { gameId } = useParams<{ gameId: string }>();
  const [user, authLoading] = useAuthState(auth);

  const [game, setGame] = useState<Game | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isOptionsScreen, setIsOptionsScreen] = useState(true);
  const [savedState, setSavedState] = useState<SavedGameState | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [usedCards, setUsedCards] = useState<string[]>([]);

  useEffect(() => {
    if (!gameId || authLoading) return;
    if (!user) {
      setError("Du må være logget inn for å spille.");
      return;
    }
    const load = async () => {
      try {
        const snapshot = await getDoc(doc(db, "games", gameId));
        if (!snapshot.exists()) {
          setError("Fant ikke spillet.");
          return;
        }
        setGame(normalizeGame(snapshot.id, snapshot.data()));
        setSavedState(loadGameState(gameId));
      } catch (err) {
        console.error(err);
        setError("Kunne ikke laste spillet.");
      }
    };
    load();
  }, [gameId, user, authLoading]);

  // Persist the game state whenever it changes during play.
  useEffect(() => {
    if (!gameId || isOptionsScreen) return;
    saveGameState(gameId, { teams, usedCards });
  }, [gameId, isOptionsScreen, teams, usedCards]);

  const startNewGame = (teamNames: string[]) => {
    if (gameId) clearGameState(gameId);
    setTeams(teamNames.map((name) => ({ name, points: 0 })));
    setUsedCards([]);
    setIsOptionsScreen(false);
  };

  const continueGame = () => {
    if (!savedState) return;
    setTeams(savedState.teams);
    setUsedCards(savedState.usedCards);
    setIsOptionsScreen(false);
  };

  if (error) {
    return (
      <div className="page-message">
        <p>{error}</p>
        <Link to="/">Tilbake til forsiden</Link>
      </div>
    );
  }

  if (!game) {
    return <div className="page-message">Laster spill…</div>;
  }

  if (isOptionsScreen) {
    return (
      <Options
        teamsSubmit={startNewGame}
        savedState={savedState}
        onContinue={continueGame}
      />
    );
  }

  return (
    <Container
      game={game}
      teams={teams}
      setTeams={setTeams}
      usedCards={usedCards}
      setUsedCards={setUsedCards}
    />
  );
};

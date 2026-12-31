import React, { useState } from "react";
import { SavedGameState } from "../utils/gameState";

type OptionsProps = {
  teamsSubmit: (teams: string[]) => void;
  savedState?: SavedGameState | null;
  onContinue?: () => void;
};

export const Options = ({ teamsSubmit, savedState, onContinue }: OptionsProps) => {
  const [teamNamesInput, setTeamNamesInput] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const teams = teamNamesInput
      .split(",")
      .map((team) => team.trim())
      .filter((team) => team.length > 0);

    if (teams.length > 0) {
      teamsSubmit(teams);
    }
  };

  return (
    <div className="options-container">
      {savedState && onContinue && (
        <div className="continue-game">
          <p>
            Du har et spill på gang:{" "}
            {savedState.teams.map((t) => `${t.name} (${t.points}$)`).join(", ")}
          </p>
          <button type="button" onClick={onContinue} className="submit-teams">
            Fortsett spill
          </button>
          <p className="continue-or">eller start et nytt spill under</p>
        </div>
      )}

      <form className="options-form" onSubmit={handleSubmit}>
        <label htmlFor="team-names">Team Names (single comma between names)</label>
        <input
          type="text"
          className="team-names"
          id="team-names"
          value={teamNamesInput}
          onChange={(e) => setTeamNamesInput(e.target.value)}
          placeholder="Team 1, Team 2, Team 3"
        />
        <button type="submit" className="submit-teams">
          {savedState ? "Nytt spill" : "Ready"}
        </button>
      </form>
    </div>
  );
};

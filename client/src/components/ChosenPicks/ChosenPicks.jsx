import { useState } from "react";
import axios from "axios";
import "../ChosenPicks/ChosenPicks.css";

export default function ChosenPicks({
  selectedTeam,
  totalPoints,
  setTotalPoints,
  nflWeek,
  season,
  games,
  token,
  navigate,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  /*----------------------------------
      1. COUNT REQUIRED AND SELECTED PICKS
  ----------------------------------*/

  const requiredPicks = games?.length ?? 0;
  const submittedPicks = Object.keys(selectedTeam).length;
  const missingPicks = Math.max(
    requiredPicks - submittedPicks,
    0
  );

  const isComplete =
    requiredPicks > 0 &&
    submittedPicks === requiredPicks &&
    games.every((game) =>
      Object.hasOwn(selectedTeam, String(game.game_id))
    );

  const hasMondayNightPick = Object.values(selectedTeam).some(
    (team) => team.isMondayNight
  );

  const validTotalPoints =
    totalPoints != null &&
    String(totalPoints).trim() !== "" &&
    Number.isInteger(Number(totalPoints)) &&
    Number(totalPoints) >= 0;

  /*----------------------------------
      2. SUBMIT MEMBER PICKS
  ----------------------------------*/

  const handleSubmitPicks = async () => {
    if (isSubmitting) return;

    if (!Number.isInteger(Number(season)) || !season) {
      alert("Invalid NFL season.");
      return;
    }

    if (!isComplete) {
      alert(
        `Incomplete entry. You must select a team for all ${requiredPicks} games.`
      );
      return;
    }

    if (!validTotalPoints) {
      alert("Enter valid Monday Night total points.");
      return;
    }

    if (!token) {
      alert("Please log in before submitting your picks.");
      return;
    }

    try {
      setIsSubmitting(true);

      const picks = Object.entries(selectedTeam).map(
        ([gameId, pick]) => ({
          game_id: gameId,
          picked_team: pick.team,
        })
      );

      console.log("NFL SEASON:", season);
      console.log("NFL WEEK:", nflWeek);
      console.log("REQUIRED PICKS:", requiredPicks);
      console.log("SUBMITTED PICKS:", submittedPicks);
      console.log("PICKS BEING SUBMITTED:", picks);

      const response = await axios.post(
        "http://localhost:5001/api/member-picks",
        {
          season: Number(season),
          week: Number(nflWeek),
          mondayTotalPoints: Number(totalPoints),
          picks,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("SUBMISSION RESPONSE:", response.data);

      alert(
        `Picks submitted successfully!\nEntry Code: ${response.data.entryCode}`
      );

      navigate("/nfl-pool-results");

    } catch (err) {
      console.error(
        "PICK SUBMISSION ERROR:",
        err.response?.data || err.message
      );

      alert(
        err.response?.data?.message ||
        "Unable to submit picks."
      );

    } finally {
      setIsSubmitting(false);
    }
  };

  /*----------------------------------
      3. DISPLAY SELECTED PICKS
  ----------------------------------*/

  return (
    <div className="chosen-picks-container">

      <div className="your-picks-heading-container">
        <h2 className="your-picks-heading">
          Your Picks
        </h2>
      </div>

      {/* SEASON AND WEEK */}

      <div className="picks-season-week">
        <p>Season: {season}</p>
        <p>Week: {nflWeek}</p>
      </div>

      {/* PICK COUNTER */}

      <div className="picks-progress-container">

        <p>
          Picks Selected:{" "}
          <strong>
            {submittedPicks} / {requiredPicks}
          </strong>
        </p>

        <p>
          Remaining Picks:{" "}
          <strong>{missingPicks}</strong>
        </p>

        <progress
          className="picks-progress-bar"
          value={submittedPicks}
          max={requiredPicks || 1}
        />

        {isComplete ? (
          <p className="picks-complete">
            All required picks have been selected.
          </p>
        ) : (
          <p className="picks-incomplete">
            Complete all picks before submitting.
          </p>
        )}

      </div>

      {/* SELECTED TEAMS */}

      {Object.keys(selectedTeam).length === 0 ? (
        <p>No teams selected.</p>
      ) : (
        Object.entries(selectedTeam).map(
          ([gameId, team]) => (
            <div key={gameId} className="chosen-team">

              <div className="picked-game-id">
                Game ID: <strong>{gameId}</strong>
              </div>

              <div className="picked-team">
                {team.team}
              </div>

              {team.isMondayNight && (
                <div className="total-points-container">

                  <label>
                    Monday Night Total Points
                  </label>

                  <input
                    className="total-points-input"
                    type="number"
                    min="0"
                    step="1"
                    value={totalPoints}
                    onChange={(e) =>
                      setTotalPoints(e.target.value)
                    }
                  />

                </div>
              )}

            </div>
          )
        )
      )}

      {/* SUBMIT BUTTON */}

      {hasMondayNightPick && (
        <button
          className="nfl-game-btn"
          onClick={handleSubmitPicks}
          disabled={
            !isComplete ||
            !validTotalPoints ||
            isSubmitting
          }
        >
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>
      )}

    </div>
  );
}
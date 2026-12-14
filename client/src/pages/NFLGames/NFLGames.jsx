import useGames from "../../hooks/useGames";
import usePicks from "../../hooks/usePicks";
import GameList from "../../components/GameList/GameList";
import ChosenPicks from "../../components/ChosenPicks/ChosenPicks";
import getNFLWeek from "../../components/weekCalculator";
import "./NFLGames.css";
import { useNavigate } from "react-router-dom";

export default function NFLGames() {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  /*----------------------------------
      1. DETERMINE SEASON AND WEEK
  ----------------------------------*/

  const season = 2026;
  const nflWeek = getNFLWeek(new Date());

  /*----------------------------------
      2. FETCH NFL GAMES
  ----------------------------------*/

  const { games = [], loading, error } = useGames(
    token,
    nflWeek,
    season
  );

  /*----------------------------------
      3. MANAGE SELECTED PICKS
  ----------------------------------*/

  const { state, selectTeam, setPoints } = usePicks();

  /*----------------------------------
      4. FILTER GAMES BY SEASON AND WEEK
  ----------------------------------*/

  const weekGames = games.filter(
    (game) =>
      Number(game.season) === Number(season) &&
      Number(game.week) === Number(nflWeek)
  );

  /*----------------------------------
      5. GROUP GAMES BY NFL WEEK
  ----------------------------------*/

  const gamesByWeek = weekGames.reduce((acc, game) => {
    const week = game.week;

    if (!acc[week]) {
      acc[week] = [];
    }

    acc[week].push(game);

    return acc;
  }, {});

  /*----------------------------------
      6. DEBUGGING
  ----------------------------------*/

  console.log("NFL SEASON:", season);
  console.log("NFL WEEK:", nflWeek);
  console.log("WEEK GAMES:", weekGames);
  console.log("REQUIRED PICKS:", weekGames.length);
  console.log("SELECTED PICKS:", state.selectedTeam);
  console.log(
    "SUBMITTED PICKS:",
    Object.keys(state.selectedTeam).length
  );

  /*----------------------------------
      7. DISPLAY NFL GAMES AND PICKS
  ----------------------------------*/

  return (
    <div className="nfl-games-container">
      <h1 className="nfl-games-title">
        NFL Week {nflWeek} Schedule
      </h1>

      <div className="games-chosen">
        {loading ? (
          <h2>Loading NFL Games...</h2>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <>
            <GameList
              gamesByWeek={gamesByWeek}
              selectedTeam={state.selectedTeam}
              handleTeamSelect={selectTeam}
              nflWeek={nflWeek}
            />

            <ChosenPicks
              selectedTeam={state.selectedTeam}
              totalPoints={state.totalPoints}
              setTotalPoints={setPoints}
              nflWeek={nflWeek}
              season={season}
              games={weekGames}
              token={token}
              navigate={navigate}
            />
          </>
        )}
      </div>
    </div>
  );
}
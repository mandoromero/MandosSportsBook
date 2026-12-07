
import "../PoolTable/PoolTable.css";

/*================================
        GET MEMBER'S PICK
================================*/

function getPickedTeam(picks, game) {
  const gameId = String(game.game_id);

  return picks?.[gameId] ?? "-";
}

/*================================
        DETERMINE PICK RESULT
================================*/

function getPickResult(picks, game) {
  const pickedTeam = getPickedTeam(picks, game);

  // Do not score missing picks or unfinished games.
  if (pickedTeam === "-" || !game.is_completed) {
    return "pending";
  }

  // A completed game without a winner is a tie.
  if (!game.winning_team) {
    return "tie";
  }

  return pickedTeam === game.winning_team
    ? "win"
    : "loss";
}

/*================================
        CALCULATE WINS/LOSSES
================================*/

function calculateRecord(picks, games) {
  let wins = 0;
  let losses = 0;

  games.forEach((game) => {
    const result = getPickResult(picks, game);

    if (result === "win") {
      wins++;
    } else if (result === "loss") {
      losses++;
    }
  });

  return { wins, losses };
}

/*================================
        NFL POOL TABLE
================================*/

export default function PoolTable({
  cards = [],
  games = [],
  week,
}) {
  const sortedGames = [...games].sort(
    (a, b) =>
      new Date(a.commence_time) -
      new Date(b.commence_time)
  );

  const displayWeek =
    week ?? cards[0]?.week ?? games[0]?.week ?? 3;

  /*================================
        MONDAY NIGHT TOTAL POINTS
  ================================*/

  const mondayNightGame = sortedGames.find(
    (game) => game.is_monday_night === true
  );

  const mondayActualTotal =
    mondayNightGame?.is_completed
      ? mondayNightGame.actual_total_points
      : null;

  return (
    <div className="pool-table-container">
      <h2>Week {displayWeek} NFL Pool</h2>

      {/* Monday Night Actual Total Points */}

      <div className="mnf-actual-total">
        <strong>Monday Night Actual Total Points: </strong>

        {!mondayNightGame
          ? "No Monday Night Game"
          : mondayActualTotal ?? "Pending"}
      </div>

      {sortedGames.length === 0 ? (
        <p>No games found for Week {displayWeek}.</p>
      ) : (
        <div className="pool-table-scroll">
          <table className="pool-table">
            <thead>
              <tr className="pool-header-row">
                <th className="rotate sticky-entry-code">Entry Code</th>
                <th className="rotate sticky-first-name">First Name</th>
                <th className="rotate sticky-last-name">Last Name</th>

                {sortedGames.map((game) => (
                  <th key={game.game_id} className="rotate">
                    <div className="header-game">
                      <div className="game-id">
                        Game ID: {game.game_id}
                      </div>
                      <div className="team">
                        {game.home_team}
                      </div>

                      <div className="vs">vs.</div>

                      <div className="team">
                        {game.away_team}
                      </div>
                    </div>
                  </th>
                ))}

                <th className="rotate">W-L</th>
                <th className="rotate">MNF Total</th>
              </tr>
            </thead>

            <tbody>
              {cards.map((card) => {
                const { wins, losses } = calculateRecord(
                  card.picks,
                  sortedGames
                );

                return (
                  <tr key={card.card_id}>
                    <td className="sticky-entry-code">{card.entry_code}</td>
                    <td className="sticky-first-name">{card.first_name}</td>
                    <td className="sticky-last-name">{card.last_name}</td>

                    {sortedGames.map((game) => {
                      const pickedTeam = getPickedTeam(
                        card.picks,
                        game
                      );

                      const pickResult = getPickResult(
                        card.picks,
                        game
                      );

                      return (
                        <td
                          key={game.game_id}
                          className={`pick-${pickResult}`}
                        >
                          {pickedTeam}
                        </td>
                      );
                    })}

                    {/* Wins and Losses */}

                    <td className="win-loss-record">
                      <span className="wins-count">
                        {wins}
                      </span>

                      {"-"}

                      <span className="losses-count">
                        {losses}
                      </span>
                    </td>

                    {/* Member's MNF Prediction */}

                    <td>
                      {card.monday_total_points ?? "-"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div> 
      )}
    </div>
  );
}

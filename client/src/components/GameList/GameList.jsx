import GameItem from "../GameItem/GameItem";
import "../GameList/GameList.css";

export default function GameList({
  gamesByWeek,
  selectedTeam,
  handleTeamSelect,
  nflWeek,
}) {
  const safeWeeks = gamesByWeek || {};

  const groupByDate = (games) => {
    return games.reduce((acc, game) => {
      const date = new Date(game.commence_time).toLocaleDateString(
        "en-US",
        {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }
      );

      if (!acc[date]) {
        acc[date] = [];
      }

      acc[date].push(game);

      return acc;
    }, {});
  };

  return (
    <div className="game-list-container">
      {Object.entries(safeWeeks)
        .filter(([week]) => Number(week) === Number(nflWeek))
        .map(([week, games]) => (
          <div key={week} className="week-container">
            <h2>Week {week}</h2>

            {Object.entries(groupByDate(games)).map(
              ([date, dateGames]) => (
                <div key={date} className="date-container">
                  <h3>{date}</h3>

                  {dateGames
                    .sort(
                      (a, b) =>
                        new Date(a.commence_time) -
                        new Date(b.commence_time)
                    )
                    .map((game) => (
                      <GameItem
                        key={game.game_id}
                        game={game}
                        selectedTeam={selectedTeam}
                        handleTeamSelect={handleTeamSelect}
                      />
                    ))}
                </div>
              )
            )}
          </div>
        ))}
    </div>
  );
}
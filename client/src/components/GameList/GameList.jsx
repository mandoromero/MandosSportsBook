import GameItem from "../GameItem/GameItem";
import "./GameList.css";

export default function GameList({
  gamesByWeek,
  selectedTeam,
  handleTeamSelect,
  nflWeek,
}) {
  return (
    <div className="game-list-container">
      {Object.entries(gamesByWeek)
        .filter(
          ([week]) => Number(week) === Number(nflWeek)
        )
        .map(([week, games]) => {
          const sortedGames = [...games].sort(
            (a, b) =>
              new Date(a.commence_time) -
              new Date(b.commence_time)
          );

          const gamesByDate = sortedGames.reduce(
            (acc, game) => {
              const date = new Date(
                game.commence_time
              ).toLocaleDateString("en-US", {
                timeZone: "America/New_York",
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              });

              if (!acc[date]) {
                acc[date] = [];
              }

              acc[date].push(game);

              return acc;
            },
            {}
          );

          return (
            <div key={week} className="week-container">
              {Object.entries(gamesByDate).map(
                ([date, dateGames]) => (
                  <div key={date} className="game-date-group">
                    <h2 className="game-date-heading">
                      {date}
                    </h2>

                    {dateGames.map((game) => (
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
          );
        })}
    </div>
  );
}

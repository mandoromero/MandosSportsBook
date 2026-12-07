import "../GameItem/GameItem.css";

export default function GameItem({
  game,
  selectedTeam,
  handleTeamSelect,
}) {
  const gameId = game.game_id;

  return (
    <div className="game-item-container">
      <span className="game-id">
        Game ID: {gameId}
      </span>

      <p className="game-time">
        {new Date(game.commence_time).toLocaleTimeString(
          "en-US",
          {
            timeZone: "America/New_York",
            hour: "numeric",
            minute: "2-digit",
            timeZoneName: "short",
          }
        )}
      </p>

      <div className="game-matchup">
        <label className="team-container">
          <span className="team">{game.away_team}</span>

          <input
            className="team-input"
            type="radio"
            name={`pick-${gameId}`}
            value="A"
            checked={selectedTeam[gameId]?.pick === "A"}
            onClick={() => handleTeamSelect(game, "A")}
            readOnly
          />
        </label>

        <span className="vs">vs.</span>

        <label className="team-container">
          <span className="team">{game.home_team}</span>

          <input
            className="team-input"
            type="radio"
            name={`pick-${gameId}`}
            value="H"
            checked={selectedTeam[gameId]?.pick === "H"}
            onClick={() => handleTeamSelect(game, "H")}
            readOnly
          />
        </label>
      </div>
    </div>
  );
}
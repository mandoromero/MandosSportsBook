import "../NFLGameOddsTable/NFLGamesOddsTable.css";

export default function NFlGamesOddsTable() {
    return (
        <div className="nfl_game_odds_table_container">
            <table clssName="nfl_game_odds_table">
                <thead>
                    <tr className="nfl_game_odds_row">
                        <th>Teams</th>
                        <th>Spread</th>
                        <th>Over/Under</th>
                        <th>Money LIne</th>
                    </tr>
                    <tr className="nfl_home-"></tr>
                </thead>
                <tbody>
                    <tr className="nfl_away-team-odds">
                        <td className="nfl_away-team">{away_team}</td>
                        
                    </tr>
                </tbody>
            </table>
        </div>
    )
}
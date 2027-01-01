import "../NFLGameOdds/NFLGameOdds.css";

export default function NFLGameOdds() {
    return (
        <div className="nfl-game-odds-container">
            <h2>NFL Game Odds</h2>
            <div className="game_container">
                <div className="id_info">
                    <p className="game_id">{game_id}</p>
                    <p className="game-date">{game_date}</p>
                    <p className="game-tiem">{game_time}</p>
                </div>
                
            </div>
        </div>
    )
}
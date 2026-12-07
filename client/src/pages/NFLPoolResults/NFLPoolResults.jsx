import { useState, useEffect } from "react";
import axios from "axios";
import PoolTable from "../../components/PoolTable/PoolTable";
import getNFLWeek from "../../components/weekCalculator";
import "../NFLPoolResults/NFLPoolResults.css";

export default function NFLPoolResults() {
  const token = localStorage.getItem("token");

  // Automatically determine NFL season and week
  const season = 2026;
  const week = getNFLWeek(new Date());

  const [games, setGames] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const weekGames = games.filter(
    (game) => Number(game.week) === Number(week)
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Please log in to view pool results.");
      return;
    }

    if (!week) {
      setLoading(false);
      setError("No active NFL pool week.");
      return;
    }

    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await axios.get(
          `http://localhost:5001/api/nfl/results/${week}?season=${season}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("NFL SEASON:", season);
        console.log("NFL WEEK:", week);
        console.log("GAMES:", res.data.games);
        console.log("ENTRIES:", res.data.entries);
        console.log("FIRST GAME:", res.data.games?.[0]);
        console.log("FIRST ENTRY:", res.data.entries?.[0]);
        console.log(
          "FIRST ENTRY PICKS:",
          res.data.entries?.[0]?.picks
        );

        setGames(res.data.games || []);
        setCards(res.data.entries || []);

      } catch (err) {
        console.error("Error fetching NFL pool results:", err);
        console.error("Response:", err.response?.data);

        setError("Unable to load NFL pool results.");

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [token, week, season]);

  if (loading) return <p>Loading NFL pool results...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="pool-results-container">
      <PoolTable
        cards={cards}
        games={weekGames}
        week={week}
      />
    </div>
  );
}
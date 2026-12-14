import { useState, useEffect } from "react";
import axios from "axios";
import PoolTable from "../../components/PoolTable/PoolTable";
import getNFLWeek from "../../components/weekCalculator";
import WeekSelector from "../../components/WeekSelector/WeekSelector";
import "../NFLPoolResults/NFLPoolResults.css";

export default function NFLPoolResults() {
  const token = localStorage.getItem("token");

  /*----------------------------------
      1. NFL SEASON AND WEEK
  ----------------------------------*/

  const season = 2026;
  const currentWeek = Number(getNFLWeek(new Date()));

  const [selectedWeek, setSelectedWeek] = useState(
    currentWeek || 1
  );

  /*----------------------------------
      2. MANAGE RESULTS STATE
  ----------------------------------*/

  const [games, setGames] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*----------------------------------
      3. FILTER GAMES BY SELECTED WEEK
  ----------------------------------*/

  const weekGames = games.filter(
    (game) =>
      Number(game.week) === Number(selectedWeek) &&
      Number(game.season) === Number(season)
  );

  /*----------------------------------
      4. FETCH WEEKLY RESULTS
  ----------------------------------*/

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Please log in to view pool results.");
      return;
    }

    const controller = new AbortController();

    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        setGames([]);
        setCards([]);

        const res = await axios.get(
          `http://localhost:5001/api/nfl/results/${selectedWeek}?season=${season}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        if (controller.signal.aborted) return;

        console.log("NFL SEASON:", season);
        console.log("CURRENT NFL WEEK:", currentWeek);
        console.log("SELECTED NFL WEEK:", selectedWeek);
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
        if (controller.signal.aborted) return;

        console.error(
          "Error fetching NFL pool results:",
          err
        );

        console.error("Response:", err.response?.data);

        setError("Unable to load NFL pool results.");

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchResults();

    return () => controller.abort();

  }, [token, selectedWeek, season, currentWeek]);

  /*----------------------------------
      5. DISPLAY WEEKLY RESULTS
  ----------------------------------*/

  return (
    <div className="pool-results-container">

      <WeekSelector
        selectedWeek={selectedWeek}
        setSelectedWeek={setSelectedWeek}
      />

      {loading ? (
        <p>Loading Week {selectedWeek} NFL pool results...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <PoolTable
          cards={cards}
          games={weekGames}
          week={selectedWeek}
        />
      )}

    </div>
  );
}
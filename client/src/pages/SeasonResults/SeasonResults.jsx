import { useState, useEffect } from "react";
import axios from "axios";
import SeasonStandings from "../../components/SeasonStandings/SeasonStandings";
import "../SeasonResults/SeasonResults.css";

export default function SeasonResults() {
  const token = localStorage.getItem("token");
  const season = 2026;

  /*----------------------------------
      1. MANAGE SEASON RESULTS STATE
  ----------------------------------*/

  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*----------------------------------
      2. FETCH SEASON RESULTS
  ----------------------------------*/

  useEffect(() => {
    if (!token) {
      setLoading(false);
      setError("Please log in to view season results.");
      return;
    }

    const fetchSeasonResults = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `http://localhost:5001/api/nfl/season-results/${season}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("NFL SEASON:", season);
        console.log("SEASON STANDINGS:", response.data.standings);

        setStandings(response.data.standings || []);

      } catch (err) {
        console.error(
          "SEASON RESULTS ERROR:",
          err.response?.data || err.message
        );

        setError(
          err.response?.data?.message ||
          "Unable to load season results."
        );

      } finally {
        setLoading(false);
      }
    };

    fetchSeasonResults();
  }, [token, season]);

  /*----------------------------------
      3. DISPLAY SEASON RESULTS
  ----------------------------------*/

  return (
  <div className="season-results-container">

    <h1 className="season-results-title">
      {season} NFL Season Results
    </h1>

    {loading && (
      <p>Loading season results...</p>
    )}

    {error && (
      <p className="season-results-error">
        {error}
      </p>
    )}

    <SeasonStandings standings={standings} />

  </div>
);
}
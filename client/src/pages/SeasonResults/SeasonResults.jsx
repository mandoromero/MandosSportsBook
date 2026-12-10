
import { useState, useEffect } from "react";
import axios from "axios";
import SeasonStandings from "../../components/SeasonStandings/SeasonStandings";
import "./SeasonResults.css";

export default function SeasonResults() {
  const token = localStorage.getItem("token");
  const season = 2026;

  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

        const res = await axios.get(
          `http://localhost:5001/api/nfl/season-results/${season}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log("NFL SEASON:", season);
        console.log("SEASON STANDINGS:", res.data.standings);

        setStandings(res.data.standings || []);

      } catch (err) {
        console.error("SEASON RESULTS ERROR:", err);

        setError("Unable to load season results.");

        if (err.response?.status === 401) {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }
      } finally {
        setLoading(false);
      }
    };

    fetchSeasonResults();
  }, [token, season]);

  return (
    <div className="season-results-container">
      <h1>{season} Season Results</h1>

      {loading ? (
        <p>Loading season results...</p>
      ) : error ? (
        <p>{error}</p>
      ) : (
        <SeasonStandings standings={standings} />
      )}
    </div>
  );
}

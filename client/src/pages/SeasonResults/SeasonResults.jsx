
import { useState, useEffect } from "react";
import axios from "axios";
import "./SeasonResults.css";

export default function SeasonResults() {
  const token = localStorage.getItem("token");
  const season = 2026;

  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /*================================
        FETCH SEASON RESULTS
  ================================*/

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

        setStandings(res.data.standings || []);

      } catch (err) {
        console.error("SEASON RESULTS ERROR:", err);

        setError("Unable to load season results.");
      } finally {
        setLoading(false);
      }
    };

    fetchSeasonResults();
  }, [token, season]);

  /*================================
        SORT SEASON STANDINGS
  ================================*/

  const sortedStandings = [...standings].sort(
    (a, b) =>
      Number(b.winning_percentage) -
      Number(a.winning_percentage) ||
      Number(b.wins) - Number(a.wins) ||
      Number(a.member_id) - Number(b.member_id)
  );

  if (loading) {
    return <p>Loading season results...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="season-results-container">
      <h1>{season} Season Results</h1>

      <div className="season-results-scroll">
        <table className="season-results-table">
          <thead>
            <tr className="season-results-header">
              <th>Rank</th>
              <th>Member ID</th>
              <th>Username</th>
              <th>Wins/Losses</th>
              <th>Winning Percentage</th>
            </tr>
          </thead>

          <tbody>
            {sortedStandings.length === 0 ? (
              <tr>
                <td colSpan={5}>
                  No season results available.
                </td>
              </tr>
            ) : (
              sortedStandings.map((member, index) => (
                <tr key={member.member_id}>
                  <td>{index + 1}</td>

                  <td>{member.member_id}</td>

                  <td>{member.username}</td>

                  <td className="season-record">
                    <span className="season-wins">
                      {member.wins}
                    </span>

                    {"-"}

                    <span className="season-losses">
                      {member.losses}
                    </span>
                  </td>

                  <td>
                    {Number(
                      member.winning_percentage
                    ).toFixed(2)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

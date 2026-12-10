import "./SeasonStandings.css";

export default function SeasonStandings({
  standings = [],
}) {
  const sortedStandings = [...standings].sort(
    (a, b) =>
      Number(b.winning_percentage) -
      Number(a.winning_percentage) ||
      Number(b.wins) - Number(a.wins) ||
      Number(a.member_id) - Number(b.member_id)
  );

  return (
    <div className="season-standings-container">
      <div className="season-standings-scroll">
        <table className="season-standings-table">
          <thead>
            <tr className="season-standings-header">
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
                    {Number(member.wins) +
                      Number(member.losses) === 0
                      ? "N/A"
                      : `${Number(
                          member.winning_percentage
                        ).toFixed(2)}%`}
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

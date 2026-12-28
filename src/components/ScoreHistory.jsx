export default function ScoreHistory({ scores }) {
  return (
    <div className="score-history">
      <h2>Score History</h2>

      {scores.length === 0 ? (
        <p>No games played yet. Start playing to see your scores!</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Username</th>
                <th>Word</th>
                <th>Result</th>
                <th>Score</th>
                <th>Total Attempts</th>
                <th>Incorrect Attempts</th>
              </tr>
            </thead>

            <tbody>
              {scores.map((record, index) => (
                <tr key={`${record.date}-${index}`}>
                  <td>{record.username}</td>
                  <td>{record.targetWord.toUpperCase()}</td>
                  <td>{record.result.toUpperCase()}</td>
                  <td>{record.score}</td>
                  <td>{record.totalAttempts}</td>
                  <td>{record.incorrectAttempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

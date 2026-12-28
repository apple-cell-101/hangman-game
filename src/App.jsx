import { useState, useEffect } from "react";
import { useAuth } from "./context/AuthContext";
import Hangman from "./components/Hangman";
import ScoreHistory from "./components/ScoreHistory";
import "./App.css";

function App() {
  const { username, login, logout } = useAuth();

  const [name, setName] = useState("");
  const [scores, setScores] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hangmanScores")) || [];
    } catch {
      return [];
    }
  });

  const [round, setRound] = useState(0);

  // Keep score history saved after refreshing
  useEffect(() => {
    localStorage.setItem("hangmanScores", JSON.stringify(scores));
  }, [scores]);

  const handleLogin = (e) => {
    e.preventDefault();

    if (!name.trim()) {
      alert("Please enter your username.");
      return;
    }

    login(name.trim());
  };

  const handleGameEnd = (record) => {
    setScores((previousScores) => [record, ...previousScores]);
  };

  const handleReplay = () => {
    setRound((previousRound) => previousRound + 1);
  };

  if (!username) {
    return (
      <div className="login-container">
        <form className="login-box" onSubmit={handleLogin}>
          <h1>Hangman Game</h1>
          <p>Welcome! Enter your username to start playing.</p>

          <input
            type="text"
            placeholder="Enter your username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={30}
          />

          <button type="submit">Start Game</button>
        </form>
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div>
          <h1>Hangman Game</h1>
          <p>Welcome, {username}!</p>
        </div>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </header>

      <main>
        <section className="game-card">
          <h2>Guess the Hidden Word!</h2>

          <p className="instructions">
            Guess the letters or the complete word. You have 6 incorrect
            attempts.
          </p>

          <Hangman
            key={round}
            username={username}
            onGameEnd={handleGameEnd}
            onReplay={handleReplay}
          />
        </section>

        <ScoreHistory scores={scores} />
      </main>

      <footer>
        <p>Hangman Game | React Application</p>
      </footer>
    </div>
  );
}

export default App;

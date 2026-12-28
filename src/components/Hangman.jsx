import { useState, useEffect, useRef } from "react";
import { generate } from "random-words";

export default function Hangman({ username, onGameEnd, onReplay }) {
  const canvasRef = useRef(null);
  const targetWord = useRef("");
  const finishedRef = useRef(false);

  const [isInit, setIsInit] = useState(true);
  const [definition, setDefinition] = useState("");
  const [guessedLetters, setGuessedLetters] = useState([]);
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [wordGuess, setWordGuess] = useState("");
  const [result, setResult] = useState("");
  const [message, setMessage] = useState("");

  const MAX_WRONG = 6;

  const generateTargetWord = async () => {
    setIsInit(true);
    setDefinition("");
    setGuessedLetters([]);
    setWrongGuesses(0);
    setTotalAttempts(0);
    setWordGuess("");
    setResult("");
    setMessage("");
    finishedRef.current = false;

    const word = generate({ minLength: 5, maxLength: 8 }).toLowerCase();
    targetWord.current = word;

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(
          word
        )}`
      );

      if (!response.ok) {
        setDefinition("Try to guess the hidden English word!");
      } else {
        const data = await response.json();
        const hint = data[0]?.meanings?.[0]?.definitions?.[0]?.definition;
        setDefinition(hint || "Try to guess the hidden English word!");
      }
    } catch {
      setDefinition("Try to guess the hidden English word!");
    }

    setIsInit(false);
  };

  useEffect(() => {
    generateTargetWord();
  }, []);

  // Draw the Hangman
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "#2c3e50";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";

    const drawLine = (x1, y1, x2, y2) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    drawLine(20, 230, 120, 230);
    drawLine(50, 230, 50, 20);
    drawLine(50, 20, 150, 20);
    drawLine(150, 20, 150, 50);

    if (wrongGuesses >= 1) {
      ctx.beginPath();
      ctx.arc(150, 70, 20, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (wrongGuesses >= 2) drawLine(150, 90, 150, 150);
    if (wrongGuesses >= 3) drawLine(150, 110, 120, 135);
    if (wrongGuesses >= 4) drawLine(150, 110, 180, 135);
    if (wrongGuesses >= 5) drawLine(150, 150, 125, 190);
    if (wrongGuesses >= 6) drawLine(150, 150, 175, 190);
  }, [wrongGuesses]);

  // Save result once when the game finishes
  const finishGame = (gameResult, incorrect, attempts) => {
    if (finishedRef.current) return;

    finishedRef.current = true;

    const score = gameResult === "win" ? Math.max(0, 100 - incorrect * 10) : 0;

    setResult(gameResult);

    onGameEnd({
      username,
      targetWord: targetWord.current,
      score,
      totalAttempts: attempts,
      incorrectAttempts: incorrect,
      result: gameResult,
      date: new Date().toLocaleString(),
    });
  };

  // Guess one letter
  const handleLetterGuess = (letter) => {
    if (result || guessedLetters.includes(letter)) return;

    const updatedLetters = [...guessedLetters, letter];
    const newTotal = totalAttempts + 1;

    setGuessedLetters(updatedLetters);
    setTotalAttempts(newTotal);

    if (targetWord.current.includes(letter)) {
      setMessage("Correct guess!");

      const allRevealed = [...targetWord.current].every((char) =>
        updatedLetters.includes(char)
      );

      if (allRevealed) {
        finishGame("win", wrongGuesses, newTotal);
      }
    } else {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);
      setMessage("Incorrect guess!");

      if (newWrong >= MAX_WRONG) {
        finishGame("loss", newWrong, newTotal);
      }
    }
  };

  // Guess the complete word
  const handleWordGuess = (e) => {
    e.preventDefault();

    if (result) return;

    const guess = wordGuess.trim().toLowerCase();

    if (!guess) {
      setMessage("Please enter a word.");
      return;
    }

    if (!/^[a-z]+$/.test(guess)) {
      setMessage("Please enter English letters only.");
      return;
    }

    const newTotal = totalAttempts + 1;
    setTotalAttempts(newTotal);

    if (guess === targetWord.current) {
      setMessage("You guessed the word correctly!");
      finishGame("win", wrongGuesses, newTotal);
    } else {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);
      setMessage("That is not the correct word!");
      setWordGuess("");

      if (newWrong >= MAX_WRONG) {
        finishGame("loss", newWrong, newTotal);
      }
    }
  };

  if (isInit) {
    return <h3 className="loading">Loading your word...</h3>;
  }

  return (
    <div className="hangman-game">
      <div className="game-top">
        <div className="drawing-section">
          <canvas ref={canvasRef} width={220} height={250} />
        </div>

        <div className="hint-section">
          <h3>Dictionary Hint</h3>
          <p>{definition}</p>
        </div>
      </div>

      <div className="game-information">
        <p>
          Incorrect attempts:{" "}
          <strong>
            {wrongGuesses}/{MAX_WRONG}
          </strong>
        </p>
        <p>
          Total attempts: <strong>{totalAttempts}</strong>
        </p>
        <p>
          Guessed letters:{" "}
          {guessedLetters.length
            ? guessedLetters.join(", ").toUpperCase()
            : "None"}
        </p>
      </div>

      <div className="word-display">
        {[...targetWord.current].map((letter, index) => (
          <span className="letter-box" key={index}>
            {result || guessedLetters.includes(letter)
              ? letter.toUpperCase()
              : ""}
          </span>
        ))}
      </div>

      {!result && (
        <>
          <h3>Choose a Letter</h3>

          <div className="keyboard">
            {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => {
              const lowerLetter = letter.toLowerCase();

              return (
                <button
                  key={letter}
                  type="button"
                  disabled={guessedLetters.includes(lowerLetter)}
                  onClick={() => handleLetterGuess(lowerLetter)}
                  className={
                    guessedLetters.includes(lowerLetter) ? "key used" : "key"
                  }
                >
                  {letter}
                </button>
              );
            })}
          </div>

          <form className="word-form" onSubmit={handleWordGuess}>
            <h3>Guess the Whole Word</h3>

            <input
              type="text"
              value={wordGuess}
              onChange={(e) => setWordGuess(e.target.value)}
              placeholder="Enter your word"
            />

            <button type="submit">Guess Word</button>
          </form>

          <p className="game-message">{message}</p>
        </>
      )}

      {result && (
        <div className="result-section">
          <h2 className={result === "win" ? "win-text" : "loss-text"}>
            {result === "win" ? "You Won!" : "Game Over!"}
          </h2>

          <p>
            The correct word was:{" "}
            <strong>{targetWord.current.toUpperCase()}</strong>
          </p>

          <p>
            Score:{" "}
            <strong>
              {result === "win" ? Math.max(0, 100 - wrongGuesses * 10) : 0}
            </strong>
          </p>

          <p>
            Total attempts: <strong>{totalAttempts}</strong>
          </p>

          <button type="button" onClick={onReplay}>
            Play Again
          </button>
        </div>
      )}
    </div>
  );
}

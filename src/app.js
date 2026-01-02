import { useState } from "react";
import "./App.css";

const wins = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(""));
  const [status, setStatus] = useState("Your turn (X)");
  const [gameOver, setGameOver] = useState(false);
  const [level, setLevel] = useState("easy");

  const clickSound = new Audio(
    "https://actions.google.com/sounds/v1/cartoon/pop.ogg"
  );
  const winSound = new Audio(
    "https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"
  );

  function handleClick(i) {
    if (board[i] || gameOver) return;

    const newBoard = [...board];
    newBoard[i] = "X";
    setBoard(newBoard);
    clickSound.play();

    if (checkWinner(newBoard, "X")) {
      setStatus("You win 🎉");
      winSound.play();
      setGameOver(true);
      return;
    }

    if (isDraw(newBoard)) return;

    setStatus("Computer's turn...");
    setTimeout(() => computerMove(newBoard), 400);
  }

  function computerMove(currentBoard) {
    let move;

    if (level === "easy") {
      move = randomMove(currentBoard);
    } else if (level === "medium") {
      move = findBestMove(currentBoard, "O") ?? randomMove(currentBoard);
    } else {
      move = minimax(currentBoard, "O").index;
    }

    const newBoard = [...currentBoard];
    newBoard[move] = "O";
    setBoard(newBoard);
    clickSound.play();

    if (checkWinner(newBoard, "O")) {
      setStatus("Computer wins 🤖");
      winSound.play();
      setGameOver(true);
      return;
    }

    if (isDraw(newBoard)) return;

    setStatus("Your turn (X)");
  }

  function randomMove(b) {
    const empty = b.map((v,i) => v === "" ? i : null).filter(v => v !== null);
    return empty[Math.floor(Math.random() * empty.length)];
  }

  function findBestMove(b, player) {
    for (let [a,b2,c] of wins) {
      const line = [b[a], b[b2], b[c]];
      if (line.filter(v => v === player).length === 2 && line.includes("")) {
        return [a,b2,c][line.indexOf("")];
      }
    }
    return null;
  }

  function minimax(b, player) {
    const empty = b.map((v,i) => v === "" ? i : null).filter(v => v !== null);

    if (checkWinner(b, "X")) return { score: -10 };
    if (checkWinner(b, "O")) return { score: 10 };
    if (empty.length === 0) return { score: 0 };

    const moves = [];

    for (let i of empty) {
      const newBoard = [...b];
      newBoard[i] = player;

      const result = minimax(newBoard, player === "O" ? "X" : "O");
      moves.push({ index: i, score: result.score });
    }

    return player === "O"
      ? moves.reduce((a,b) => b.score > a.score ? b : a)
      : moves.reduce((a,b) => b.score < a.score ? b : a);
  }

  function checkWinner(b, p) {
    return wins.some(([a,b2,c]) =>
      b[a] === p && b[b2] === p && b[c] === p
    );
  }

  function isDraw(b) {
    if (b.every(cell => cell)) {
      setStatus("It's a draw!");
      setGameOver(true);
      return true;
    }
    return false;
  }

  function resetGame() {
    setBoard(Array(9).fill(""));
    setStatus("Your turn (X)");
    setGameOver(false);
  }

  return (
    <div className="app">
      <h1>Tic Tac Toe</h1>

      <select value={level} onChange={e => setLevel(e.target.value)}>
        <option value="easy">Easy</option>
        <option value="medium">Medium</option>
        <option value="hard">Hard</option>
      </select>

      <p>{status}</p>

      <div className="board">
        {board.map((cell, i) => (
          <button
            key={i}
            className={`cell ${cell}`}
            onClick={() => handleClick(i)}
          >
            {cell}
          </button>
        ))}
      </div>

      <button className="reset" onClick={resetGame}>Restart</button>
    </div>
  );
}

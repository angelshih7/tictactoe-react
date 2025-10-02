import { useEffect, useMemo, useRef, useState } from "react";
import { bestMove, isDraw, other, winnerWithLine, winnerOf } from "./game";
import type { Cell, Player } from "./game";
import confetti from "canvas-confetti";
import "./app.css";

type Difficulty = "EASY" | "MEDIUM" | "HARD";
type Mode = "AI" | "PVP"; // vs AI or Two Players

export default function App() {
  // core game state
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<Player>("X");
  const [status, setStatus] = useState<"PLAYING"|"WON"|"DRAW">("PLAYING");
  const [winner, setWinner] = useState<Player|null>(null);
  const [winLine, setWinLine] = useState<number[] | null>(null);

  // mode & settings
  const [mode, setMode] = useState<Mode>("AI");
  const [aiPlaysAs, setAiPlaysAs] = useState<Player>("O");
  const [difficulty, setDifficulty] = useState<Difficulty>("HARD");

  // player names (used in PVP, optional in AI)
  const [nameX, setNameX] = useState("Player X");
  const [nameO, setNameO] = useState("Player O");

  const empties = useMemo(() => board.map((c,i)=> c===null? i : -1).filter(i=>i>=0), [board]);

  const canHumanMove =
    status === "PLAYING" && (mode === "PVP" || (mode === "AI" && turn !== aiPlaysAs));

  // --- Confetti control (prevent multiple fires per round)
  const confettiFired = useRef(false);

  // evaluate board on every change
  useEffect(() => {
    const { winner: w, line } = winnerWithLine(board);
    if (w) {
      setStatus("WON");
      setWinner(w);
      setWinLine(line ? [...line] : null);
      return;
    }
    if (isDraw(board)) {
      setStatus("DRAW");
      setWinner(null);
      setWinLine(null);
      return;
    }
    setStatus("PLAYING");
    setWinner(null);
    setWinLine(null);
  }, [board]);

  // AI move when it's the AI's turn
  useEffect(() => {
    if (mode !== "AI") return;
    if (status !== "PLAYING") return;
    if (turn !== aiPlaysAs) return;

    const id = setTimeout(() => {
      let move: number;
      if (difficulty === "EASY") {
        move = empties[Math.floor(Math.random()*empties.length)];
      } else if (difficulty === "MEDIUM") {
        move = findWinningMove(board, aiPlaysAs)
          ?? findWinningMove(board, other(aiPlaysAs))
          ?? empties[Math.floor(Math.random()*empties.length)];
      } else {
        move = bestMove(board, aiPlaysAs);
      }
      if (move !== -1 && board[move] === null) {
        const b = board.slice(); b[move] = aiPlaysAs;
        setBoard(b);
        setTurn(other(turn));
      }
    }, 180);
    return () => clearTimeout(id);
  }, [mode, status, turn, aiPlaysAs, board, empties, difficulty]);

  // Fire confetti once when someone wins; reset when a new round starts
  useEffect(() => {
    if (status === "WON" && !confettiFired.current) {
      confettiFired.current = true;
      fireConfetti();
    }
    if (status === "PLAYING") {
      confettiFired.current = false;
    }
  }, [status]);

  function tap(i: number) {
    if (!canHumanMove) return;
    if (board[i] !== null) return;
    const b = board.slice(); b[i] = turn;
    setBoard(b);
    setTurn(other(turn));
  }

  function newRound() {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setStatus("PLAYING");
    setWinner(null);
    setWinLine(null);
    confettiFired.current = false;
  }

  function resetAll() {
    setMode("AI");
    setAiPlaysAs("O");
    setDifficulty("HARD");
    setNameX("Player X");
    setNameO("Player O");
    newRound();
  }

  function cycleDifficulty() {
    setDifficulty(d => d === "EASY" ? "MEDIUM" : d === "MEDIUM" ? "HARD" : "EASY");
  }

  const turnLabel = (() => {
    if (status !== "PLAYING") return "";
    if (mode === "PVP") {
      const n = turn === "X" ? (nameX || "Player X") : (nameO || "Player O");
      return `Turn: ${n} (${turn})`;
    } else {
      return turn === aiPlaysAs ? `Turn: AI (${turn})` : `Turn: You (${turn})`;
    }
  })();

  const winnerLabel = (() => {
    if (status === "DRAW") return "It’s a draw 🤝";
    if (status !== "WON" || !winner) return "";
    if (mode === "AI") {
      const humanMark = other(aiPlaysAs);
      return winner === humanMark ? "YOU WIN!!! 🎉" : "AI wins 😈";
    } else {
      const name = winner === "X" ? (nameX || "Player X") : (nameO || "Player O");
      return `${name} wins! 🏆`;
    }
  })();

  return (
    <div className="wrap">
      <h1 className="title">Tic-Tac-Toe <span className="subtitle">(vs AI or 2P)</span></h1>

      {/* Mode + settings */}
      <div className="toolbar">
        <div className="segment">
          <button
            className={`seg ${mode === "AI" ? "active" : ""}`}
            onClick={() => { setMode("AI"); newRound(); }}
          >AI</button>
          <button
            className={`seg ${mode === "PVP" ? "active" : ""}`}
            onClick={() => { setMode("PVP"); newRound(); }}
          >2 Players</button>
        </div>

        {mode === "AI" ? (
          <>
            <button className="btn" onClick={() => { setAiPlaysAs(p => p === "O" ? "X" : "O"); newRound(); }}>
              You play as: {aiPlaysAs === "O" ? "X (Human)" : "O (Human)"}
            </button>
            <button className="btn" onClick={cycleDifficulty}>Difficulty: {difficulty}</button>
          </>
        ) : (
          <div className="names">
            <input className="name" value={nameX} onChange={e=>setNameX(e.target.value)} placeholder="Player X name" />
            <input className="name" value={nameO} onChange={e=>setNameO(e.target.value)} placeholder="Player O name" />
          </div>
        )}

        <button className="btn" onClick={newRound}>New Round</button>
        <button className="btn" onClick={resetAll}>Reset All</button>
      </div>

      {/* Board */}
      <div className="board">
        {board.map((cell, i) => {
          const mark = cell ?? "";
          const isWinning = !!winLine?.includes(i);
          return (
            <button
              key={i}
              className={`cell ${mark ? "filled" : ""} ${isWinning ? "win" : ""}`}
              onClick={() => tap(i)}
              disabled={!canHumanMove || cell !== null || status !== "PLAYING"}
            >
              <span className="mark">{mark}</span>
            </button>
          );
        })}
      </div>

      {/* Status / Winner */}
      <div className="status">
        {status === "PLAYING" && <p className="turn">{turnLabel}</p>}
        {status !== "PLAYING" && (
          <div className={`banner ${status === "WON" ? "show" : "draw"}`}>
            <p>{winnerLabel}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function findWinningMove(board: Cell[], p: Player): number | null {
  const empties = board.map((c,i)=> c===null? i : -1).filter(i=>i>=0);
  for (const i of empties) {
    const b = board.slice(); b[i] = p;
    if (winnerOf(b) === p) return i;
  }
  return null;
}

// Fire a few celebratory bursts
function fireConfetti() {
  const colors = ["#7c3aed", "#06b6d4", "#22c55e", "#f97316", "#f43f5e"];

  // side bursts
  confetti({ particleCount: 80, spread: 60, origin: { x: 0.15, y: 0.7 }, colors });
  confetti({ particleCount: 80, spread: 60, origin: { x: 0.85, y: 0.7 }, colors });

  // big pop
  setTimeout(() => {
    confetti({
      particleCount: 160,
      spread: 100,
      startVelocity: 45,
      scalar: 0.9,
      origin: { y: 0.25 },
      colors
    });
  }, 180);

  // lingering sparkle
  const end = Date.now() + 700;
  (function frame() {
    confetti({
      particleCount: 6,
      startVelocity: 20,
      spread: 80,
      ticks: 120,
      origin: { x: Math.random(), y: Math.random() * 0.3 + 0.1 },
      colors
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();
}

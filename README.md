# Tic-Tac-Toe (React + TypeScript) — AI and Two-Player

A small web app for playing Tic-Tac-Toe against an AI (Easy / Medium / Hard) or locally with two players. The project separates pure game logic from the UI and includes a minimal, responsive design with dark mode and visual win highlights.

> Live demo: https://tictactoe-react-sandy-two.vercel.app/
> Stack: React, TypeScript, Vite, canvas-confetti

---

## Features
- Game modes: AI or 2-Player (with optional player names).
- AI difficulties:
  - Easy: random choice
  - Medium: win/block heuristics
  - Hard: minimax with alpha-beta pruning
- Visual polish: animated tiles, highlighted winning line, victory banner, dark/light styling.
- Clear separation of concerns: UI in `App.tsx`; deterministic engine in `src/game.ts`.

## Project Structure
```
tictactoe-react/
├─ public/
│  └─ vite.svg               # for README / link previews
├─ src/
│  ├─ App.tsx                # UI: mode toggle, names, board, banner, confetti trigger
│  ├─ app.css                # Styling, dark mode, animations, win highlights
│  ├─ game.ts                # Pure engine: rules, winner detection, minimax AI
│  └─ main.tsx               # React bootstrap
├─ index.html                # Root HTML (can add Open Graph tags)
├─ package.json
├─ tsconfig.json
├─ tsconfig.app.json
├─ vite.config.ts
└─ README.md
```


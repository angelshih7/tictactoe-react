# Tic-Tac-Toe (React + TypeScript) — AI and Two-Player

A small web app for playing Tic-Tac-Toe against an AI (Easy / Medium / Hard) or locally with two players. The project separates pure game logic from the UI and includes a minimal, responsive design with dark mode and visual win highlights.

> Live demo: 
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


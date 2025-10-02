export type Player = "X" | "O";
export type Cell = Player | null;

export const lines = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6],
] as const;

export function winnerOf(board: Cell[]): Player | null {
  for (const [a,b,c] of lines) {
    const v = board[a];
    if (v && board[b] === v && board[c] === v) return v;
  }
  return null;
}

export function winnerWithLine(board: Cell[]): { winner: Player | null; line: readonly number[] | null } {
  for (const L of lines) {
    const [a,b,c] = L;
    const v = board[a];
    if (v && board[b] === v && board[c] === v) return { winner: v, line: L };
  }
  return { winner: null, line: null };
}

export function isDraw(board: Cell[]) {
  return winnerOf(board) === null && board.every(c => c !== null);
}

export function availableMoves(board: Cell[]) {
  return board.map((c,i)=> c===null? i : -1).filter(i=>i>=0);
}

export function other(p: Player): Player { return p === "X" ? "O" : "X"; }

function withMove(board: Cell[], i: number, p: Player): Cell[] {
  const b = board.slice();
  b[i] = p;
  return b;
}

// Minimax with alpha-beta; returns the best move index
export function bestMove(board: Cell[], ai: Player): number {
  const moves = availableMoves(board);
  if (moves.length === 0) return -1;

  const human = other(ai);

  function minimax(
    b: Cell[],
    current: Player,
    depth: number,
    alphaIn: number,
    betaIn: number
  ): [number, number?] {
    const w = winnerOf(b);
    if (w) return [w === ai ? 10 - depth : depth - 10];
    if (isDraw(b)) return [0];

    let alpha = alphaIn, beta = betaIn;
    let bestMove: number | undefined;

    if (current === ai) {
      let best = -Infinity;
      for (const m of availableMoves(b)) {
        const [score] = minimax(withMove(b, m, current), human, depth + 1, alpha, beta);
        if (score > best) { best = score; bestMove = m; }
        alpha = Math.max(alpha, best);
        if (beta <= alpha) break;
      }
      return [best, bestMove];
    } else {
      let best = Infinity;
      for (const m of availableMoves(b)) {
        const [score] = minimax(withMove(b, m, current), ai, depth + 1, alpha, beta);
        if (score < best) { best = score; bestMove = m; }
        beta = Math.min(beta, best);
        if (beta <= alpha) break;
      }
      return [best, bestMove];
    }
  }

  const [, mv] = minimax(board, ai, 0, -Infinity, Infinity);
  return mv ?? moves[0];
}
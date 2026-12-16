// ============================================================
// Morpion : logique pure (aucune dépendance React)
// ------------------------------------------------------------
// Plateau de 9 cases indexées ligne par ligne :
//   0 | 1 | 2
//   3 | 4 | 5
//   6 | 7 | 8
// ============================================================

export type Mark = "X" | "O";
export type Cell = Mark | null;
export type Board = Cell[];
export type Level = "facile" | "imbattable";

export interface Win {
  mark: Mark;
  line: number[];
}

// Les 8 alignements gagnants : 3 lignes, 3 colonnes, 2 diagonales
const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function emptyBoard(): Board {
  return Array<Cell>(9).fill(null);
}

export function other(mark: Mark): Mark {
  return mark === "X" ? "O" : "X";
}

export function freeCells(board: Board): number[] {
  return board.flatMap((cell, index) => (cell === null ? [index] : []));
}

export function findWinner(board: Board): Win | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) {
      return { mark, line };
    }
  }
  return null;
}

// ------------------------------------------------------------
// Minimax avec élagage alpha-bêta
// ------------------------------------------------------------
// Score du point de vue de l'IA : victoire = 10 - profondeur (gagner vite),
// défaite = profondeur - 10 (perdre le plus tard possible), nul = 0.
function minimax(
  board: Board,
  toPlay: Mark,
  ai: Mark,
  depth: number,
  alpha: number,
  beta: number,
): number {
  const win = findWinner(board);
  if (win) return win.mark === ai ? 10 - depth : depth - 10;

  const free = freeCells(board);
  if (free.length === 0) return 0;

  const maximizing = toPlay === ai;
  let best = maximizing ? -Infinity : Infinity;

  for (const index of free) {
    board[index] = toPlay;
    const score = minimax(board, other(toPlay), ai, depth + 1, alpha, beta);
    board[index] = null;

    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    if (beta <= alpha) break;
  }

  return best;
}

// Tous les meilleurs coups de l'IA (chaque coup est évalué avec une fenêtre
// complète : les scores comparés à la racine sont donc exacts).
export function bestMoves(board: Board, ai: Mark): number[] {
  const work = [...board];
  let bestScore = -Infinity;
  let moves: number[] = [];

  for (const index of freeCells(work)) {
    work[index] = ai;
    const score = minimax(work, other(ai), ai, 1, -Infinity, Infinity);
    work[index] = null;

    if (score > bestScore) {
      bestScore = score;
      moves = [index];
    } else if (score === bestScore) {
      moves.push(index);
    }
  }

  return moves;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

// Coup joué par l'IA.
//  - imbattable : un des meilleurs coups du minimax (au pire, match nul)
//  - facile     : gagne si elle le peut, sinon joue au hasard
export function chooseMove(board: Board, ai: Mark, level: Level): number {
  const free = freeCells(board);

  if (level === "facile") {
    const winning = free.find((index) => {
      const next = [...board];
      next[index] = ai;
      return findWinner(next)?.mark === ai;
    });
    return winning ?? pick(free);
  }

  return pick(bestMoves(board, ai));
}

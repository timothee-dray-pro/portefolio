import { useEffect, useState } from "react";
import styles from "../../styles/Morpion.module.css";
import {
  Board,
  Level,
  Mark,
  chooseMove,
  emptyBoard,
  findWinner,
  freeCells,
  other,
} from "./engine";

// ============================================================
// Morpion : contre l'IA (facile ou imbattable) ou à deux
// ------------------------------------------------------------
// Le joueur X commence la première manche, puis le premier joueur
// alterne à chaque nouvelle manche. Contre l'IA, vous jouez X.
// ============================================================

type Mode = "ia" | "duo";
type Scores = Record<Mark | "draw", number>;

const AI_MARK: Mark = "O";
const AI_DELAY_MS = 450; // laisse le temps de voir son propre coup
const NO_SCORE: Scores = { X: 0, O: 0, draw: 0 };

function XMark() {
  return (
    <svg viewBox="0 0 100 100" className={`${styles.mark} ${styles.markX}`} aria-hidden>
      <line x1="24" y1="24" x2="76" y2="76" />
      <line x1="76" y1="24" x2="24" y2="76" />
    </svg>
  );
}

function OMark() {
  return (
    <svg viewBox="0 0 100 100" className={`${styles.mark} ${styles.markO}`} aria-hidden>
      <circle cx="50" cy="50" r="27" />
    </svg>
  );
}

function Morpion() {
  const [mode, setMode] = useState<Mode>("ia");
  const [level, setLevel] = useState<Level>("imbattable");
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [starter, setStarter] = useState<Mark>("X");
  const [turn, setTurn] = useState<Mark>("X");
  const [scores, setScores] = useState<Scores>(NO_SCORE);

  const win = findWinner(board);
  const isDraw = !win && freeCells(board).length === 0;
  const over = win !== null || isDraw;
  const aiTurn = mode === "ia" && turn === AI_MARK && !over;

  const name = (mark: Mark): string => {
    if (mode === "duo") return `Joueur ${mark}`;
    return mark === AI_MARK ? "IA" : "Vous";
  };

  const play = (index: number) => {
    if (board[index] !== null || over) return;

    const next = [...board];
    next[index] = turn;
    setBoard(next);

    const result = findWinner(next);
    if (result) {
      setScores((s) => ({ ...s, [result.mark]: s[result.mark] + 1 }));
    } else if (freeCells(next).length === 0) {
      setScores((s) => ({ ...s, draw: s.draw + 1 }));
    } else {
      setTurn(other(turn));
    }
  };

  // Tour de l'IA : coup joué après un court délai (annulé si le plateau
  // change entre-temps, par exemple sur « Nouvelle manche »)
  useEffect(() => {
    if (!aiTurn) return;
    const timer = setTimeout(() => play(chooseMove(board, AI_MARK, level)), AI_DELAY_MS);
    return () => clearTimeout(timer);
  }, [aiTurn, board, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const newRound = () => {
    const nextStarter = other(starter);
    setStarter(nextStarter);
    setTurn(nextStarter);
    setBoard(emptyBoard());
  };

  const resetAll = () => {
    setStarter("X");
    setTurn("X");
    setBoard(emptyBoard());
    setScores(NO_SCORE);
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    setMode(next);
    resetAll();
  };

  const changeLevel = (next: Level) => {
    if (next === level) return;
    setLevel(next);
    resetAll();
  };

  let status: string;
  let statusClass = "";
  if (win) {
    if (mode === "ia") {
      status = win.mark === AI_MARK ? "L'IA remporte la manche" : "Bravo, vous avez gagné !";
      statusClass = win.mark === AI_MARK ? styles.statusLose : styles.statusWin;
    } else {
      status = `${name(win.mark)} remporte la manche !`;
      statusClass = styles.statusWin;
    }
  } else if (isDraw) {
    status = "Match nul";
  } else if (aiTurn) {
    status = "L'IA réfléchit…";
  } else {
    status = mode === "ia" ? "À vous de jouer" : `Au tour du ${name(turn)}`;
  }

  return (
    <div className={styles.morpion}>
      {/* --- Réglages --- */}
      <div className={styles.toolbar}>
        <div className={styles.segmented} role="group" aria-label="Mode de jeu">
          <button
            className={styles.segment}
            aria-pressed={mode === "ia"}
            onClick={() => changeMode("ia")}
          >
            Contre l'IA
          </button>
          <button
            className={styles.segment}
            aria-pressed={mode === "duo"}
            onClick={() => changeMode("duo")}
          >
            À deux
          </button>
        </div>

        {mode === "ia" && (
          <div className={styles.segmented} role="group" aria-label="Niveau de l'IA">
            <button
              className={styles.segment}
              aria-pressed={level === "facile"}
              onClick={() => changeLevel("facile")}
            >
              Facile
            </button>
            <button
              className={styles.segment}
              aria-pressed={level === "imbattable"}
              onClick={() => changeLevel("imbattable")}
            >
              Imbattable
            </button>
          </div>
        )}
      </div>

      {/* --- Scores --- */}
      <div className={styles.scores}>
        <div className={`${styles.score} ${!over && turn === "X" ? styles.scoreActive : ""}`}>
          <span className={styles.scoreLabel}>
            <span className={`${styles.dot} ${styles.dotX}`} aria-hidden />
            {name("X")}
          </span>
          <span className={styles.scoreValue}>{scores.X}</span>
        </div>
        <div className={`${styles.score} ${styles.scoreDraw}`}>
          <span className={styles.scoreLabel}>Nuls</span>
          <span className={styles.scoreValue}>{scores.draw}</span>
        </div>
        <div className={`${styles.score} ${!over && turn === "O" ? styles.scoreActive : ""}`}>
          <span className={styles.scoreLabel}>
            <span className={`${styles.dot} ${styles.dotO}`} aria-hidden />
            {name("O")}
          </span>
          <span className={styles.scoreValue}>{scores.O}</span>
        </div>
      </div>

      <p className={`${styles.status} ${statusClass}`} role="status" aria-live="polite">
        {status}
      </p>

      {/* --- Plateau --- */}
      <div className={styles.boardArea}>
        <div className={styles.board} role="grid" aria-label="Plateau du morpion">
          {board.map((cell, index) => {
            const inWin = win?.line.includes(index) ?? false;
            const row = Math.floor(index / 3) + 1;
            const col = (index % 3) + 1;
            return (
              <button
                key={index}
                className={`${styles.cell} ${inWin ? styles.cellWin : ""}`}
                onClick={() => play(index)}
                disabled={cell !== null || over || aiTurn}
                aria-label={`Ligne ${row}, colonne ${col}${cell ? ` : ${cell}` : ", vide"}`}
              >
                {cell === "X" && <XMark />}
                {cell === "O" && <OMark />}
              </button>
            );
          })}
        </div>
      </div>

      {/* --- Actions --- */}
      <div className={styles.actions}>
        <button className={styles.primaryButton} onClick={newRound}>
          {over ? "Manche suivante" : "Nouvelle manche"}
        </button>
        <button className={styles.secondaryButton} onClick={resetAll}>
          Remettre à zéro
        </button>
      </div>
    </div>
  );
}

export default Morpion;

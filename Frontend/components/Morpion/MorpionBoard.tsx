import styles from "../../styles/Morpion.module.css";
import { Board } from "./engine";

// Plateau 3 × 3, commun aux parties locales et en ligne.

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

type Props = {
  board: Board;
  winLine: number[] | null;
  canPlay: (index: number) => boolean; // la case est-elle jouable maintenant ?
  onPlay: (index: number) => void;
};

function MorpionBoard({ board, winLine, canPlay, onPlay }: Props) {
  return (
    <div className={styles.boardArea}>
      <div className={styles.board} role="grid" aria-label="Plateau du morpion">
        {board.map((cell, index) => {
          const inWin = winLine?.includes(index) ?? false;
          const row = Math.floor(index / 3) + 1;
          const col = (index % 3) + 1;
          return (
            <button
              key={index}
              className={`${styles.cell} ${inWin ? styles.cellWin : ""}`}
              onClick={() => onPlay(index)}
              disabled={!canPlay(index)}
              aria-label={`Ligne ${row}, colonne ${col}${cell ? ` : ${cell}` : ", vide"}`}
            >
              {cell === "X" && <XMark />}
              {cell === "O" && <OMark />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default MorpionBoard;

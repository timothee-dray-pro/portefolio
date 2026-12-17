import { FormEvent, useId, useState } from "react";
import styles from "../../styles/Morpion.module.css";
import MorpionBoard from "./MorpionBoard";
import { other } from "./engine";
import { useMorpionOnline } from "./useMorpionOnline";

// ============================================================
// Morpion en ligne : salon (créer / rejoindre), attente, partie
// ============================================================

const dotClass = (mark: "X" | "O") => `${styles.dot} ${mark === "X" ? styles.dotX : styles.dotO}`;

function MorpionOnline() {
  const online = useMorpionOnline();
  const { connection, game, error, pending } = online;
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const codeInputId = useId();

  // ---------- Connexion au serveur ----------
  if (connection !== "open") {
    const waiting = connection === "waking" || connection === "connecting";
    return (
      <div className={styles.onlinePanel}>
        <p className={styles.connection} role="status">
          {waiting && <span className={styles.pulse} aria-hidden />}
          {connection === "waking" && "Réveil du serveur de jeu… (jusqu'à une minute)"}
          {connection === "connecting" && "Connexion au serveur…"}
          {connection === "down" && "Serveur de jeu injoignable pour le moment."}
          {connection === "lost" && "La connexion au serveur a été perdue."}
        </p>
        {!waiting && (
          <button className={styles.primaryButton} onClick={online.retry}>
            Réessayer
          </button>
        )}
      </div>
    );
  }

  // ---------- Salon : créer ou rejoindre ----------
  if (!game) {
    const join = (event: FormEvent) => {
      event.preventDefault();
      if (code.length === 4) online.joinGame(code);
    };

    return (
      <div className={styles.onlinePanel}>
        <div className={styles.onlineIntro}>
          <h2 className={styles.onlineTitle}>Jouer en ligne</h2>
          <p className={styles.hint}>
            Deux joueurs, deux appareils : le serveur WebSocket arbitre chaque coup.
          </p>
        </div>

        <button className={styles.primaryButton} onClick={online.createGame} disabled={pending}>
          Créer une partie
        </button>

        <div className={styles.divider}>
          <span>ou</span>
        </div>

        <form className={styles.joinForm} onSubmit={join}>
          <label className={styles.joinLabel} htmlFor={codeInputId}>
            Rejoindre avec un code
          </label>
          <div className={styles.joinRow}>
            <input
              id={codeInputId}
              className={styles.codeInput}
              inputMode="numeric"
              autoComplete="off"
              placeholder="0000"
              maxLength={4}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 4))}
            />
            <button
              className={styles.secondaryButton}
              type="submit"
              disabled={code.length !== 4 || pending}
            >
              Rejoindre
            </button>
          </div>
        </form>

        {error && (
          <p className={styles.errorText} role="alert">
            {error}
          </p>
        )}

        <p className={styles.connectionOk}>
          <span className={styles.onlineDot} aria-hidden />
          Connecté au serveur de jeu
        </p>
      </div>
    );
  }

  // ---------- Attente d'un adversaire ----------
  if (game.status === "waiting") {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(game.roomId);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch {
        // Presse-papiers indisponible : le code reste affiché.
      }
    };

    return (
      <div className={styles.onlinePanel}>
        {online.opponentLeft && (
          <p className={styles.noticeText} role="status">
            Votre adversaire a quitté la partie.
          </p>
        )}
        <p className={styles.codeLabel}>Code de la partie</p>
        <p className={styles.codeValue}>{game.roomId}</p>
        <button className={styles.secondaryButton} onClick={copy}>
          {copied ? "Code copié" : "Copier le code"}
        </button>
        <p className={styles.hint}>
          Votre adversaire ouvre Morpion › En ligne et entre ce code, sur son appareil ou dans
          un autre onglet.
        </p>
        <p className={styles.connection} role="status">
          <span className={styles.pulse} aria-hidden />
          En attente d'un adversaire…
        </p>
        <button className={styles.secondaryButton} onClick={online.leave}>
          Quitter la partie
        </button>
      </div>
    );
  }

  // ---------- Partie en cours ou manche terminée ----------
  const opponentMark = other(game.you);
  const over = game.status === "finished";
  const myTurn = game.status === "playing" && game.turn === game.you;

  let status: string;
  let statusClass = "";
  if (game.winner === "draw") {
    status = "Match nul";
  } else if (game.winner === game.you) {
    status = "Bravo, vous avez gagné !";
    statusClass = styles.statusWin;
  } else if (game.winner) {
    status = "Votre adversaire remporte la manche";
    statusClass = styles.statusLose;
  } else {
    status = myTurn ? "À vous de jouer" : "Au tour de votre adversaire…";
  }

  return (
    <>
      <p className={styles.roomInfo}>
        Partie {game.roomId} · manche {game.round} · vous jouez
        <span className={dotClass(game.you)} aria-hidden />
        {game.you}
      </p>

      <div className={styles.scores}>
        <div className={`${styles.score} ${myTurn ? styles.scoreActive : ""}`}>
          <span className={styles.scoreLabel}>
            <span className={dotClass(game.you)} aria-hidden />
            Vous
          </span>
          <span className={styles.scoreValue}>{game.scores[game.you]}</span>
        </div>
        <div className={`${styles.score} ${styles.scoreDraw}`}>
          <span className={styles.scoreLabel}>Nuls</span>
          <span className={styles.scoreValue}>{game.scores.draw}</span>
        </div>
        <div
          className={`${styles.score} ${game.status === "playing" && !myTurn ? styles.scoreActive : ""}`}
        >
          <span className={styles.scoreLabel}>
            <span className={dotClass(opponentMark)} aria-hidden />
            Adversaire
          </span>
          <span className={styles.scoreValue}>{game.scores[opponentMark]}</span>
        </div>
      </div>

      <p className={`${styles.status} ${statusClass}`} role="status" aria-live="polite">
        {status}
      </p>

      <MorpionBoard
        board={game.board}
        winLine={game.line}
        canPlay={(index) => myTurn && !pending && game.board[index] === null}
        onPlay={online.play}
      />

      {error && (
        <p className={styles.errorText} role="alert">
          {error}
        </p>
      )}

      <div className={styles.actions}>
        <button className={styles.primaryButton} onClick={online.rematch} disabled={!over || pending}>
          Manche suivante
        </button>
        <button className={styles.secondaryButton} onClick={online.leave}>
          Quitter la partie
        </button>
      </div>
    </>
  );
}

export default MorpionOnline;

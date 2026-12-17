import { useCallback, useEffect, useRef, useState } from "react";
import { GAME_SERVER_URL, wakeGameServer } from "../../Data/gameServer";
import { Board, Mark } from "./engine";

// ============================================================
// Morpion en ligne : connexion WebSocket au serveur de jeux
// ------------------------------------------------------------
// Le serveur fait autorité : le client envoie des intentions (créer,
// rejoindre, jouer une case) et affiche l'état complet que le serveur
// renvoie après chaque changement. Aucun coup n'est appliqué localement,
// les deux écrans ne peuvent donc pas diverger.
// ============================================================

export type OnlineGame = {
  roomId: string;
  role: "admin" | "user";
  you: Mark;
  opponent: boolean;
  status: "waiting" | "playing" | "finished";
  board: Board;
  turn: Mark;
  winner: Mark | "draw" | null;
  line: number[] | null;
  scores: Record<Mark | "draw", number>;
  round: number;
};

// waking : réveil du serveur (hébergement gratuit en veille)
// lost : connexion coupée en cours de route ; down : serveur injoignable
export type Connection = "waking" | "connecting" | "open" | "down" | "lost";

// Raisons renvoyées par le serveur, traduites pour l'affichage.
const ERROR_MESSAGES: Record<string, string> = {
  "Room's id doesnt match": "Aucune partie en attente avec ce code.",
  "Player is already in another room": "Vous êtes déjà dans une partie.",
  "Too many rooms already created": "Le serveur est complet, réessayez plus tard.",
  notYourTurn: "Ce n'est pas votre tour.",
  cellTaken: "Cette case est déjà prise.",
  invalidCell: "Case invalide.",
  roundOver: "La manche est terminée.",
  notPlaying: "La partie n'a pas encore commencé.",
  roundNotOver: "La manche n'est pas terminée.",
  notInRoom: "Vous n'êtes dans aucune partie.",
};

const errorMessage = (reason: unknown) =>
  (typeof reason === "string" && ERROR_MESSAGES[reason]) || "Action refusée par le serveur.";

export function useMorpionOnline() {
  const [connection, setConnection] = useState<Connection>("waking");
  const [game, setGame] = useState<OnlineGame | null>(null);
  const [opponentLeft, setOpponentLeft] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false); // requête envoyée, réponse attendue
  const [attempt, setAttempt] = useState(0); // incrémenté pour se reconnecter
  const socketRef = useRef<WebSocket | null>(null);

  // Connexion : réveil du serveur, ouverture, écoute. Fermée au démontage
  // (changement de mode, fenêtre fermée) : le serveur prévient l'adversaire.
  useEffect(() => {
    let cancelled = false;
    setConnection("waking");
    setGame(null);
    setError("");
    setPending(false);

    (async () => {
      const awake = await wakeGameServer();
      if (cancelled) return;
      if (!awake) {
        setConnection("down");
        return;
      }

      setConnection("connecting");
      const ws = new WebSocket(GAME_SERVER_URL);
      socketRef.current = ws;

      ws.onopen = () => {
        if (!cancelled) setConnection("open");
      };

      ws.onmessage = (event) => {
        if (cancelled) return;
        let data;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }

        if (data.type === "morpionState") {
          setGame(data as OnlineGame);
          setPending(false);
          // « Adversaire parti » reste affiché tant qu'on attend le suivant.
          if (data.notice === "opponentLeft") setOpponentLeft(true);
          else if (data.status !== "waiting") setOpponentLeft(false);
        } else if (data.type === "morpionError" || data.result === false) {
          setError(errorMessage(data.reason));
          setPending(false);
        } else if (data.type === "leftRoom") {
          setGame(null);
          setPending(false);
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        socketRef.current = null;
        setConnection("lost");
        setGame(null);
        setPending(false);
      };
    })();

    return () => {
      cancelled = true;
      socketRef.current?.close();
      socketRef.current = null;
    };
  }, [attempt]);

  const send = useCallback((payload: unknown): boolean => {
    const ws = socketRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setError("Pas de connexion au serveur.");
      return false;
    }
    setError("");
    ws.send(JSON.stringify(payload));
    return true;
  }, []);

  const request = useCallback(
    (payload: unknown) => {
      if (send(payload)) setPending(true);
    },
    [send]
  );

  return {
    connection,
    game,
    opponentLeft,
    error,
    pending,
    createGame: () => {
      setOpponentLeft(false);
      request({ type: "room", room: { type: "create", id: null, game: "morpion" } });
    },
    joinGame: (code: string) => {
      setOpponentLeft(false);
      request({ type: "room", room: { type: "join", id: code, game: "morpion" } });
    },
    play: (cell: number) => request({ type: "morpion", action: "move", cell }),
    rematch: () => request({ type: "morpion", action: "rematch" }),
    leave: () => {
      send({ type: "room", room: { type: "leave", id: null } });
      setGame(null);
      setOpponentLeft(false);
    },
    retry: () => setAttempt((n) => n + 1),
  };
}

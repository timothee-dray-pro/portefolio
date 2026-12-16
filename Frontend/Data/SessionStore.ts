import { create } from "zustand";

// ============================================================
// Session : écran de verrouillage
// ------------------------------------------------------------
// Le bureau démarre verrouillé. Une fois déverrouillé, on le note
// dans sessionStorage pour ne pas redemander le mot de passe à
// chaque rechargement de l'onglet. Le menu Démarrer peut reverrouiller.
// ============================================================

const SESSION_KEY = "portfolio-unlocked";

interface SessionStore {
  locked: boolean;
  restore: () => void; // relit sessionStorage au montage (côté client)
  lock: () => void;
  unlock: () => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  locked: true,

  restore: () => {
    const unlocked = window.sessionStorage.getItem(SESSION_KEY) === "1";
    set({ locked: !unlocked });
  },

  lock: () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    set({ locked: true });
  },

  unlock: () => {
    window.sessionStorage.setItem(SESSION_KEY, "1");
    set({ locked: false });
  },
}));

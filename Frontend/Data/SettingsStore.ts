import { create } from "zustand";
import { AppSettings, getSettings, updateSettings } from "./indexeddb";

// ============================================================
// Store des réglages d'apparence (miroir réactif d'IndexedDB)
// ------------------------------------------------------------
// IndexedDB reste la source persistée ; ce store en garde une copie
// en mémoire pour que le bureau, la barre des tâches et les fenêtres
// se mettent à jour instantanément quand on change un réglage dans
// l'app Paramètres (sans recharger la page).
// ============================================================

// Réglages exposés à l'interface (le reste d'AppSettings est géré ailleurs)
export type UiSettings = Pick<
  AppSettings,
  "theme" | "wallpaper" | "windowAccent" | "showSeconds" | "username"
>;

interface SettingsStore extends UiSettings {
  loaded: boolean;
  load: () => Promise<void>;
  update: (partial: Partial<UiSettings>) => Promise<void>;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  loaded: false,
  theme: "light",
  wallpaper: "",
  windowAccent: "",
  showSeconds: false,
  username: null,

  // Lit les réglages en base (appelé une fois au démarrage)
  load: async () => {
    const settings = await getSettings();
    set({
      loaded: true,
      theme: settings.theme,
      wallpaper: settings.wallpaper,
      windowAccent: settings.windowAccent,
      showSeconds: settings.showSeconds,
      username: settings.username,
    });
  },

  // Applique tout de suite à l'écran, puis persiste en base
  update: async (partial) => {
    set(partial);
    await updateSettings(partial);
  },
}));

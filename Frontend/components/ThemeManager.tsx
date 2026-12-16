import { useEffect } from "react";
import { useSettingsStore } from "../Data/SettingsStore";

// Texte lisible (noir ou blanc) sur une couleur de fond donnée,
// selon sa luminance relative (WCAG).
function readableTextOn(hex: string): string {
  const value = hex.replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(value)) return "#ffffff";

  const channel = (i: number) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);

  return luminance > 0.45 ? "#1b1b1b" : "#ffffff";
}

// ============================================================
// ThemeManager : applique les réglages d'apparence à la page
// ------------------------------------------------------------
//  - thème clair / sombre : attribut data-theme sur <html>
//  - couleur de barre de titre : variables CSS des fenêtres
// Ne rend rien ; se met à jour dès qu'un réglage change.
// ============================================================
function ThemeManager() {
  const theme = useSettingsStore((s) => s.theme);
  const accent = useSettingsStore((s) => s.windowAccent);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement.style;

    if (accent) {
      root.setProperty("--window-header-bg", accent);
      root.setProperty("--window-header-text", readableTextOn(accent));
      root.setProperty("--window-header-border", "transparent");
      // l'icône de l'app prend la couleur du texte pour rester visible
      root.setProperty("--window-header-icon", readableTextOn(accent));
    } else {
      // Pas de couleur choisie : on revient aux valeurs du thème
      root.removeProperty("--window-header-bg");
      root.removeProperty("--window-header-text");
      root.removeProperty("--window-header-border");
      root.removeProperty("--window-header-icon");
    }
  }, [accent]);

  return null;
}

export default ThemeManager;

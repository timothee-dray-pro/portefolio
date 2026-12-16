
// ============================================================
// Fonds d'écran
// ------------------------------------------------------------
// Le réglage `wallpaper` (persisté en base) vaut :
//   ""              -> image par défaut du projet
//   "preset:<id>"   -> un des dégradés ci-dessous
//   "https://..."   -> image distante choisie par l'utilisateur
// ============================================================

export interface WallpaperPreset {
  id: string;
  label: string;
  background: string; // valeur CSS de `background`
}

// Servi depuis public/ (simple URL) : importer l'image en JS la ferait passer
// par le chargeur d'images de Next 12, qui plante au build sous Node 18+.
export const DEFAULT_WALLPAPER_URL = "/wallpapers/bulle.jpg";

export const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: "default",
    label: "Bulle",
    background: `center / cover no-repeat url("${DEFAULT_WALLPAPER_URL}")`,
  },
  {
    id: "night",
    label: "Nuit",
    background:
      "radial-gradient(circle at 20% 15%, #3a2d6b 0%, #17122e 55%, #07060f 100%)",
  },
  {
    id: "ocean",
    label: "Océan",
    background: "linear-gradient(160deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
  },
  {
    id: "dawn",
    label: "Aube",
    background: "linear-gradient(135deg, #f6d365 0%, #fda085 50%, #f093a0 100%)",
  },
  {
    id: "mint",
    label: "Menthe",
    background: "linear-gradient(135deg, #43cea2 0%, #185a9d 100%)",
  },
  {
    id: "graphite",
    label: "Graphite",
    background: "linear-gradient(160deg, #3a3f47 0%, #1b1e23 100%)",
  },
];

// Une URL d'image acceptée : http(s) uniquement (pas de javascript:, data:…)
export function isValidWallpaperUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// Traduit la valeur stockée en `background` CSS
export function resolveWallpaper(value: string): string {
  if (value.startsWith("preset:")) {
    const preset = WALLPAPER_PRESETS.find(
      (p) => p.id === value.slice("preset:".length),
    );
    if (preset) return preset.background;
  } else if (isValidWallpaperUrl(value)) {
    // URL normalisée par le navigateur, guillemets et antislashs encodés :
    // la valeur reste confinée à url("…")
    const safe = new URL(value).href.replace(/"/g, "%22").replace(/\\/g, "%5C");
    return `center / cover no-repeat url("${safe}"), #1b1e23`;
  }

  return WALLPAPER_PRESETS[0].background;
}

import {
  faFolder,
  faFile,
  faBomb,
  faTerminal,
  faCalculator,
  faFolderOpen,
  faNoteSticky,
  faCircle,
  faGear,
  faUserTie,
  faHashtag,
} from "@fortawesome/free-solid-svg-icons";
import { IconDefinition } from "@fortawesome/fontawesome-svg-core";

// Icônes spécifiques des apps (par nom d'icône stocké dans AppEntry.icon).
// Table unique, utilisée par le bureau, l'explorateur, la barre des tâches,
// le menu Démarrer et la barre de titre des fenêtres.
export const APP_ICONS: Record<string, IconDefinition> = {
  mine: faBomb,
  shell: faTerminal,
  calculator: faCalculator,
  explorer: faFolderOpen,
  notepad: faNoteSticky,
  powerfour: faCircle,
  morpion: faHashtag,
  settings: faGear,
  portfolio: faUserTie,
};

export type FileType = "file" | "folder" | "app";

// Icône déduite du type ; pour une app, on prend son icône spécifique
export function resolveIcon(type: FileType, icon?: string): IconDefinition {
  if (type === "folder") return faFolder;
  if (type === "app") return (icon && APP_ICONS[icon]) || faFile;
  return faFile; // type "file"
}

// Icône d'une fenêtre (nom d'icône d'app, sinon fichier générique)
export function resolveAppIcon(icon: string): IconDefinition {
  return APP_ICONS[icon] ?? faFile;
}

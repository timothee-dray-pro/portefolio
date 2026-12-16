import { AppEntry, getApp, initializeFileSystem } from "./indexeddb";
import { APP_COLORS } from "./appColors";
import {
  useWindowManager,
  WindowKind,
  WindowProps,
} from "./WindowManagerStore";
import { useWindowStore } from "./WindowsStore";

// ============================================================
// Lancement des applications
// ------------------------------------------------------------
// Point d'entrée unique pour ouvrir une app, partagé par le bureau,
// la barre des tâches, le menu Démarrer, l'explorateur et le terminal
// (avant, chacun dupliquait sa table composant -> kind).
// ============================================================

// Nom de composant d'app (stocké en base) -> kind du window manager
export const COMPONENT_TO_KIND: Record<string, WindowKind> = {
  Minesweeper: "minesweeper",
  Shell: "shell",
  Calculator: "calculator",
  Explorer: "explorer",
  Notepad: "notepad",
  PowerFour: "powerfour",
  Morpion: "morpion",
  Settings: "settings",
  Portfolio: "portfolio",
};

export function getAppColor(app: AppEntry): string {
  return APP_COLORS[app.component] ?? "black";
}

// Ouvre TOUJOURS une nouvelle fenêtre de l'app (double-clic sur le bureau).
export function launchApp(app: AppEntry, props?: WindowProps): string | null {
  const kind = COMPONENT_TO_KIND[app.component];
  if (!kind) return null;

  return useWindowManager.getState().openWindow({
    kind,
    title: app.name,
    icon: app.icon,
    color: getAppColor(app),
    minWidth: app.config.minWidth ?? app.config.width,
    minHeight: app.config.minHeight ?? app.config.height,
    width: app.config.width,
    height: app.config.height,
    props,
  });
}

// Met une fenêtre précise au premier plan (et la restaure si réduite).
export function focusWindow(windowId: string): void {
  useWindowManager.getState().setMinimized(windowId, false);
  useWindowStore.getState().updateZIndex(windowId);
}

// Fenêtres ouvertes d'un kind, de la plus récemment active à la plus ancienne.
export function getWindowsOfKind(kind: WindowKind) {
  const zIndexById = new Map(
    useWindowStore.getState().windows.map((w) => [w.id, w.zIndex]),
  );

  return useWindowManager
    .getState()
    .windows.filter((w) => w.kind === kind)
    .sort(
      (a, b) =>
        (zIndexById.get(b.windowId) ?? 0) - (zIndexById.get(a.windowId) ?? 0),
    );
}

// Comportement "barre des tâches Windows" : si l'app est déjà ouverte,
// on ramène sa fenêtre la plus récente ; sinon on l'ouvre.
// `props` (optionnel) est transmis à la fenêtre, existante ou nouvelle.
export function focusOrLaunchApp(app: AppEntry, props?: WindowProps): void {
  const kind = COMPONENT_TO_KIND[app.component];
  if (!kind) return;

  const existing = getWindowsOfKind(kind);
  if (existing.length === 0) {
    launchApp(app, props);
    return;
  }

  if (props) {
    useWindowManager.getState().setWindowProps(existing[0].windowId, props);
  }
  focusWindow(existing[0].windowId);
}

// Raccourci : ouvre (ou ramène) le Portfolio, éventuellement sur une
// section / un projet. `nonce` force la navigation même si l'on redemande
// la même destination deux fois de suite.
export async function openPortfolio(target?: {
  section?: string;
  projectId?: string;
}): Promise<void> {
  await initializeFileSystem(); // garantit que l'app est installée
  const app = await getApp("portfolio");
  if (!app) return;

  focusOrLaunchApp(
    app,
    target ? { ...target, nonce: Date.now() } : undefined,
  );
}

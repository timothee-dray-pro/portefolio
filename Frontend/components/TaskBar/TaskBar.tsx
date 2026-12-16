import styles from "../../styles/TaskBar.module.css";
import { useEffect, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { isSortable } from "@dnd-kit/react/sortable";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWindows } from "@fortawesome/free-brands-svg-icons";
import TaskbarFile from "./TaskBarFile";
import StartMenu from "./StartMenu";
import Clock from "./Clock";
import {
  AppEntry,
  getTaskbarApps,
  reorderTaskbar,
  initializeFileSystem,
} from "../../Data/indexeddb";
import { useFileSystemStore } from "../../Data/FileSystemStore";
import { useWindowManager } from "../../Data/WindowManagerStore";
import { useWindowStore } from "../../Data/WindowsStore";
import {
  COMPONENT_TO_KIND,
  focusOrLaunchApp,
  focusWindow,
  getAppColor,
  getWindowsOfKind,
} from "../../Data/apps";

function TaskBar() {
  // Liste ordonnée des apps épinglées (source de vérité locale)
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [startOpen, setStartOpen] = useState<boolean>(false);

  const version = useFileSystemStore((s) => s.version);

  // Fenêtres ouvertes (données) : quels "kind" sont ouverts + leurs infos.
  const openWindows = useWindowManager((s) => s.windows);
  // Fenêtres (z-index) : on s'abonne pour se re-rendre à chaque focus.
  useWindowStore((s) => s.windows);
  const getFocusedId = useWindowStore((s) => s.getFocusedId);

  // Kinds actuellement ouverts (au moins une fenêtre) -> pour le point "ouvert".
  const openKinds = new Set(openWindows.map((w) => w.kind));

  // Kind de la fenêtre au premier plan -> pour l'indicateur "focus".
  const focusedId = getFocusedId();
  const focusedWindow = openWindows.find((w) => w.windowId === focusedId);
  const focusedKind =
    focusedWindow && !focusedWindow.minimized ? focusedWindow.kind : null;

  // Charge les apps épinglées dans l'ordre stocké
  useEffect(() => {
    const load = async () => {
      await initializeFileSystem(); // seed / migrations (une seule fois)
      const list = await getTaskbarApps();
      setApps(list);
    };
    load();
  }, [version]);

  // Clic sur une icône : comportement "barre des tâches Windows".
  //  - aucune fenêtre de ce kind -> on en ouvre une
  //  - au moins une -> on met au premier plan la plus récemment active
  //    (jamais de doublon créé depuis la barre)
  const handleIconClick = (appId: string): void => {
    const app = apps.find((a) => a.id === appId);
    if (app) focusOrLaunchApp(app);
  };

  return (
    <div className={styles.taskbar}>
      <div className={styles.side} />

      <div className={styles.center}>
        <button
          className={`${styles.startButton} ${startOpen ? styles.startButtonActive : ""}`}
          onClick={() => setStartOpen((open) => !open)}
          aria-label="Menu Démarrer"
          aria-expanded={startOpen}
          title="Démarrer"
          data-start-toggle
        >
          <FontAwesomeIcon icon={faWindows} />
        </button>

        <DragDropProvider
          onDragEnd={(event) => {
            if (event.canceled) return;

            const { source } = event.operation;
            if (!isSortable(source)) return;

            const { initialIndex, index } = source;
            if (initialIndex === index) return; // pas de changement

            setApps((prev) => {
              const next = [...prev];
              const [moved] = next.splice(initialIndex, 1);
              next.splice(index, 0, moved);

              // Persiste le nouvel ordre dans les settings
              reorderTaskbar(next.map((a) => a.id));

              return next;
            });
          }}
        >
          <div className={styles.taskbarItems}>
            {apps.map((app, index) => {
              const kind = COMPONENT_TO_KIND[app.component];
              const windowsOfKind = kind ? getWindowsOfKind(kind) : [];

              return (
                <TaskbarFile
                  key={app.id}
                  id={app.id}
                  index={index}
                  icon={app.icon}
                  color={getAppColor(app)}
                  name={app.name}
                  onClick={handleIconClick}
                  onSelectWindow={focusWindow}
                  isOpen={kind ? openKinds.has(kind) : false}
                  isFocused={kind ? focusedKind === kind : false}
                  windows={windowsOfKind.map((w) => ({
                    windowId: w.windowId,
                    title: w.title,
                    minimized: w.minimized,
                  }))}
                />
              );
            })}
          </div>
        </DragDropProvider>
      </div>

      <div className={`${styles.side} ${styles.sideRight}`}>
        <Clock />
      </div>

      {startOpen && <StartMenu onClose={() => setStartOpen(false)} />}
    </div>
  );
}

export default TaskBar;

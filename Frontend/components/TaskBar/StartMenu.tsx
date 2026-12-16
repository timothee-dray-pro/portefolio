import { useEffect, useMemo, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faLock,
  faMagnifyingGlass,
  faLayerGroup,
} from "@fortawesome/free-solid-svg-icons";
import { motion } from "framer-motion";
import styles from "../../styles/StartMenu.module.css";
import { AppEntry, getAllApps } from "../../Data/indexeddb";
import { focusOrLaunchApp, getAppColor, openPortfolio } from "../../Data/apps";
import { useSessionStore } from "../../Data/SessionStore";
import { useSettingsStore } from "../../Data/SettingsStore";
import { CATEGORY_LABELS, PROFILE, PROJECTS } from "../../Data/portfolioData";
import { resolveIcon } from "../icons";

// Normalise pour une recherche tolérante : minuscules, sans accents
function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");
}

// ============================================================
// Menu Démarrer : toutes les apps installées + recherche
// (apps et projets du portfolio), verrouillage de la session.
// ============================================================
function StartMenu({ onClose }: { onClose: () => void }) {
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [query, setQuery] = useState<string>("");
  const menuRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const lock = useSessionStore((s) => s.lock);
  const username = useSettingsStore((s) => s.username);

  useEffect(() => {
    getAllApps().then((list) =>
      setApps([...list].sort((a, b) => a.name.localeCompare(b.name, "fr"))),
    );
    inputRef.current?.focus();
  }, []);

  // Fermeture : clic en dehors (sauf sur le bouton Démarrer) ou Échap
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (menuRef.current?.contains(target)) return;
      if (target.closest("[data-start-toggle]")) return; // géré par le bouton
      onClose();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKey);
    };
  }, [onClose]);

  const search = normalize(query.trim());

  const visibleApps = useMemo(
    () => (search ? apps.filter((a) => normalize(a.name).includes(search)) : apps),
    [apps, search],
  );

  // Les projets n'apparaissent qu'en recherche (nom, description, techno)
  const matchingProjects = useMemo(() => {
    if (!search) return [];
    return PROJECTS.filter((p) =>
      normalize(
        [
          p.name,
          p.tagline,
          ...p.stack,
          ...p.categories.map((c) => CATEGORY_LABELS[c]),
        ].join(" "),
      ).includes(search),
    );
  }, [search]);

  const launch = (app: AppEntry) => {
    focusOrLaunchApp(app);
    onClose();
  };

  const openProject = (projectId: string) => {
    openPortfolio({ section: "projects", projectId });
    onClose();
  };

  // Entrée : lance le premier résultat
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (visibleApps[0]) launch(visibleApps[0]);
    else if (matchingProjects[0]) openProject(matchingProjects[0].id);
  };

  const nothingFound =
    search !== "" && visibleApps.length === 0 && matchingProjects.length === 0;

  return (
    <motion.div
      ref={menuRef}
      className={styles.menu}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 34 }}
      role="dialog"
      aria-label="Menu Démarrer"
    >
      <form className={styles.searchBar} onSubmit={handleSubmit}>
        <FontAwesomeIcon icon={faMagnifyingGlass} className={styles.searchIcon} />
        <input
          ref={inputRef}
          className={styles.searchInput}
          type="text"
          placeholder="Rechercher une application ou un projet"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          spellCheck={false}
        />
      </form>

      <div className={styles.body}>
        {visibleApps.length > 0 && (
          <>
            <p className={styles.groupTitle}>
              {search ? "Applications" : "Toutes les applications"}
            </p>
            <div className={styles.appGrid}>
              {visibleApps.map((app) => (
                <button
                  key={app.id}
                  className={styles.appTile}
                  onClick={() => launch(app)}
                >
                  <FontAwesomeIcon
                    icon={resolveIcon("app", app.icon)}
                    style={{ color: getAppColor(app) }}
                    className={styles.appIcon}
                  />
                  <span className={styles.appName}>{app.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {matchingProjects.length > 0 && (
          <>
            <p className={styles.groupTitle}>Projets</p>
            <div className={styles.resultList}>
              {matchingProjects.map((project) => (
                <button
                  key={project.id}
                  className={styles.resultRow}
                  onClick={() => openProject(project.id)}
                >
                  <FontAwesomeIcon icon={faLayerGroup} className={styles.resultIcon} />
                  <span className={styles.resultText}>
                    <span className={styles.resultName}>{project.name}</span>
                    <span className={styles.resultDesc}>{project.tagline}</span>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}

        {nothingFound && (
          <p className={styles.empty}>Aucun résultat pour « {query.trim()} ».</p>
        )}
      </div>

      <div className={styles.footer}>
        {/* Session par défaut = celle du propriétaire (photo + nom) ;
            un nom choisi dans les Paramètres prend une initiale. */}
        <div className={styles.user}>
          {username ? (
            <span className={styles.userInitial}>
              {username.charAt(0).toUpperCase()}
            </span>
          ) : (
            <img src={PROFILE.avatar} alt="" className={styles.userAvatar} />
          )}
          <span className={styles.userName}>{username ?? PROFILE.fullName}</span>
        </div>
        <button
          className={styles.footerButton}
          onClick={() => {
            onClose();
            lock();
          }}
          title="Verrouiller"
          aria-label="Verrouiller la session"
        >
          <FontAwesomeIcon icon={faLock} />
        </button>
      </div>
    </motion.div>
  );
}

export default StartMenu;

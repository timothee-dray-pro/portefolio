import { useEffect, useState } from "react";
import styles from "../../styles/Settings.module.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faImage,
  faCircleHalfStroke,
  faUser,
  faThumbTack,
  faClock,
  faWindowMaximize,
  faRotateLeft,
  faCheck,
  faPalette,
} from "@fortawesome/free-solid-svg-icons";
import { resolveIcon } from "../icons";
import Modal from "../Modal/Modal";
import {
  AppEntry,
  getAllApps,
  getSettings,
  pinToTaskbar,
  unpinFromTaskbar,
  resetSystem,
} from "../../Data/indexeddb";
import { getAppColor } from "../../Data/apps";
import { useFileSystemStore } from "../../Data/FileSystemStore";
import { useSettingsStore } from "../../Data/SettingsStore";
import {
  WALLPAPER_PRESETS,
  isValidWallpaperUrl,
  resolveWallpaper,
} from "../../Data/wallpapers";

// Couleurs proposées pour la barre de titre des fenêtres ("" = thème)
const ACCENT_PRESETS: { value: string; label: string }[] = [
  { value: "", label: "Couleur du thème" },
  { value: "#2f6fdb", label: "Bleu" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#0f9d58", label: "Vert" },
  { value: "#e5484d", label: "Rouge" },
  { value: "#f59e0b", label: "Ambre" },
  { value: "#111827", label: "Encre" },
];

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${styles.switch} ${checked ? styles.switchOn : ""}`}
      onClick={onChange}
    >
      <span className={styles.switchThumb} />
    </button>
  );
}

function Settings() {
  // Réglages d'apparence : store réactif (appliqués en direct partout)
  const theme = useSettingsStore((s) => s.theme);
  const wallpaper = useSettingsStore((s) => s.wallpaper);
  const windowAccent = useSettingsStore((s) => s.windowAccent);
  const showSeconds = useSettingsStore((s) => s.showSeconds);
  const savedUsername = useSettingsStore((s) => s.username);
  const update = useSettingsStore((s) => s.update);

  // --- Fond d'écran par URL ---
  const [wallpaperUrl, setWallpaperUrl] = useState<string>(
    isValidWallpaperUrl(wallpaper) ? wallpaper : "",
  );
  const [urlError, setUrlError] = useState<string>("");

  // --- Compte ---
  const [username, setUsername] = useState<string>(savedUsername ?? "");

  // --- Barre des tâches ---
  const [apps, setApps] = useState<AppEntry[]>([]);
  const [pinnedIds, setPinnedIds] = useState<Set<string>>(new Set());

  // --- Réinitialisation ---
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  // --- Date et heure (aperçu) ---
  const [now, setNow] = useState<Date>(() => new Date());

  // Pour prévenir le reste de l'app (Desktop, TaskBar) qu'un fichier/
  // réglage a changé, comme le fait déjà le reste du projet.
  const notifyChange = useFileSystemStore((s) => s.notifyChange);

  // Chargement initial : toutes les apps + les épinglages actuels.
  useEffect(() => {
    const load = async () => {
      const [allApps, settings] = await Promise.all([
        getAllApps(),
        getSettings(),
      ]);
      setApps(allApps);
      setPinnedIds(new Set(settings.taskbarApps));
    };

    load();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Épingle/désépingle une app et met à jour l'affichage immédiatement
  // (l'appel DB part en parallèle, sans bloquer le switch visuellement).
  const togglePinned = (appId: string): void => {
    const isPinned = pinnedIds.has(appId);

    setPinnedIds((prev) => {
      const next = new Set(prev);
      if (isPinned) {
        next.delete(appId);
      } else {
        next.add(appId);
      }
      return next;
    });

    const persist = isPinned ? unpinFromTaskbar(appId) : pinToTaskbar(appId);
    persist.then(() => notifyChange());
  };

  const applyWallpaperUrl = (): void => {
    const value = wallpaperUrl.trim();
    if (!isValidWallpaperUrl(value)) {
      setUrlError("Saisissez une adresse d'image commençant par https://");
      return;
    }
    setUrlError("");
    update({ wallpaper: value });
  };

  const saveUsername = (): void => {
    const trimmed = username.trim();
    update({ username: trimmed === "" ? null : trimmed });
  };

  const usernameChanged = username.trim() !== (savedUsername ?? "");

  return (
    <div className={styles.settings}>
      <h1 className={styles.pageTitle}>Paramètres</h1>

      {/* ============================================================
          Apparence : thème, fond d'écran, barre de titre
      ============================================================ */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FontAwesomeIcon icon={faPalette} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Apparence</h2>
        </div>

        {/* Thème clair / sombre */}
        <div className={styles.field}>
          <div className={styles.switchRow}>
            <div className={styles.switchLabel}>
              <FontAwesomeIcon icon={faCircleHalfStroke} />
              <span>Thème sombre</span>
            </div>
            <Switch
              label="Thème sombre"
              checked={theme === "dark"}
              onChange={() =>
                update({ theme: theme === "dark" ? "light" : "dark" })
              }
            />
          </div>
        </div>

        {/* Fond d'écran : préréglages */}
        <div className={styles.field}>
          <label className={styles.label}>
            <FontAwesomeIcon icon={faImage} /> Fond d'écran
          </label>
          <div className={styles.wallpaperGrid}>
            {WALLPAPER_PRESETS.map((preset) => {
              const value = preset.id === "default" ? "" : `preset:${preset.id}`;
              const active = wallpaper === value;
              return (
                <button
                  key={preset.id}
                  type="button"
                  className={`${styles.wallpaperOption} ${
                    active ? styles.wallpaperActive : ""
                  }`}
                  style={{ background: preset.background }}
                  onClick={() => update({ wallpaper: value })}
                  aria-pressed={active}
                  title={preset.label}
                >
                  {active && (
                    <span className={styles.wallpaperCheck}>
                      <FontAwesomeIcon icon={faCheck} />
                    </span>
                  )}
                  <span className={styles.wallpaperName}>{preset.label}</span>
                </button>
              );
            })}
          </div>

          {/* Fond d'écran : image personnalisée */}
          <p className={styles.hint}>Ou une image en ligne :</p>
          <div className={styles.inlineRow}>
            <input
              className={styles.input}
              type="url"
              value={wallpaperUrl}
              placeholder="https://exemple.com/image.jpg"
              onChange={(e) => {
                setWallpaperUrl(e.target.value);
                setUrlError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") applyWallpaperUrl();
              }}
            />
            <button
              className={styles.primaryButton}
              onClick={applyWallpaperUrl}
              disabled={wallpaperUrl.trim() === ""}
            >
              Appliquer
            </button>
          </div>
          {urlError && <p className={styles.error}>{urlError}</p>}

          <div
            className={styles.preview}
            style={{ background: resolveWallpaper(wallpaper) }}
            aria-label="Aperçu du fond d'écran"
          />
        </div>

        {/* Couleur de la barre de titre des fenêtres */}
        <div className={styles.field}>
          <label className={styles.label}>
            <FontAwesomeIcon icon={faWindowMaximize} /> Barre de titre des
            fenêtres
          </label>
          <div className={styles.swatches}>
            {ACCENT_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`${styles.swatch} ${
                  windowAccent === preset.value ? styles.swatchActive : ""
                } ${preset.value === "" ? styles.swatchAuto : ""}`}
                style={preset.value ? { backgroundColor: preset.value } : undefined}
                onClick={() => update({ windowAccent: preset.value })}
                aria-label={preset.label}
                aria-pressed={windowAccent === preset.value}
                title={preset.label}
              />
            ))}
            <label
              className={`${styles.swatch} ${styles.swatchCustom} ${
                windowAccent &&
                !ACCENT_PRESETS.some((p) => p.value === windowAccent)
                  ? styles.swatchActive
                  : ""
              }`}
              title="Couleur personnalisée"
            >
              <input
                type="color"
                value={windowAccent || "#2f6fdb"}
                onChange={(e) => update({ windowAccent: e.target.value })}
                aria-label="Couleur personnalisée"
              />
            </label>
          </div>
        </div>
      </section>

      {/* ============================================================
          Date et heure
      ============================================================ */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FontAwesomeIcon icon={faClock} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Date et heure</h2>
        </div>

        <p className={styles.clockPreview}>
          {now.toLocaleDateString("fr-FR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          <strong>
            {now.toLocaleTimeString("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
              second: showSeconds ? "2-digit" : undefined,
            })}
          </strong>
        </p>

        <div className={styles.switchRow}>
          <div className={styles.switchLabel}>
            <span>Afficher les secondes dans la barre des tâches</span>
          </div>
          <Switch
            label="Afficher les secondes"
            checked={showSeconds}
            onChange={() => update({ showSeconds: !showSeconds })}
          />
        </div>
      </section>

      {/* ============================================================
          Compte : nom d'utilisateur (branché sur les settings)
      ============================================================ */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FontAwesomeIcon icon={faUser} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Compte</h2>
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Nom d'utilisateur</label>
          <div className={styles.inlineRow}>
            <input
              className={styles.input}
              type="text"
              value={username}
              placeholder="invité"
              onChange={(e) => setUsername(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveUsername();
              }}
            />
            <button
              className={styles.primaryButton}
              onClick={saveUsername}
              disabled={!usernameChanged}
            >
              Enregistrer
            </button>
          </div>
          <p className={styles.hint}>
            Utilisé dans les chemins de l'explorateur et du terminal.
          </p>
        </div>
      </section>

      {/* ============================================================
          Barre des tâches : liste de TOUTES les apps du système,
          épinglables via un switch (branché sur pinToTaskbar/unpinFromTaskbar)
      ============================================================ */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FontAwesomeIcon icon={faThumbTack} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Barre des tâches</h2>
        </div>

        <p className={styles.hint}>
          Choisis les applications épinglées dans la barre des tâches.
        </p>

        <div className={styles.appList}>
          {apps.map((app) => {
            const pinned = pinnedIds.has(app.id);

            return (
              <div key={app.id} className={styles.appRow}>
                <div className={styles.appInfo}>
                  <FontAwesomeIcon
                    icon={resolveIcon("app", app.icon)}
                    className={styles.appIcon}
                    style={{ color: getAppColor(app) }}
                  />
                  <span className={styles.appName}>{app.name}</span>
                </div>

                <Switch
                  label={`Épingler ${app.name}`}
                  checked={pinned}
                  onChange={() => togglePinned(app.id)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* ============================================================
          Réinitialisation (remplace l'ancien bouton DEBUG)
      ============================================================ */}
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <FontAwesomeIcon icon={faRotateLeft} className={styles.sectionIcon} />
          <h2 className={styles.sectionTitle}>Réinitialiser</h2>
        </div>
        <p className={styles.hint}>
          Remet le bureau dans son état d'origine : fichiers, dossiers,
          réglages et records sont effacés.
        </p>
        <button
          className={styles.dangerButton}
          onClick={() => setConfirmReset(true)}
        >
          Réinitialiser le système
        </button>
      </section>

      {confirmReset && (
        <Modal
          title="Réinitialiser le système"
          variant="confirm"
          message="Tous vos fichiers, dossiers et réglages seront effacés. Cette action est définitive."
          confirmLabel="Réinitialiser"
          danger
          onConfirm={async () => {
            await resetSystem();
            window.location.reload();
          }}
          onClose={() => setConfirmReset(false)}
        />
      )}
    </div>
  );
}

export default Settings;

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDesktop } from "@fortawesome/free-solid-svg-icons";
import styles from "../styles/Home.module.css";
import Desktop from "../components/Desktop/Desktop";
import TaskBar from "../components/TaskBar/TaskBar";
import LockScreen from "../components/LockScreen/LockScreen";
import ThemeManager from "../components/ThemeManager";
import Portfolio from "../components/Portfolio/Portfolio";
import { useSessionStore } from "../Data/SessionStore";
import { useSettingsStore } from "../Data/SettingsStore";
import { useWindowManager } from "../Data/WindowManagerStore";
import { openPortfolio } from "../Data/apps";

// En dessous de cette largeur, le bureau n'est pas utilisable :
// on affiche directement le Portfolio en plein écran.
const MOBILE_QUERY = "(max-width: 767px)";

function Index() {
  const [mounted, setMounted] = useState<boolean>(false);
  const [mobile, setMobile] = useState<boolean>(false);

  const locked = useSessionStore((s) => s.locked);
  const restoreSession = useSessionStore((s) => s.restore);
  const unlock = useSessionStore((s) => s.unlock);
  const loadSettings = useSettingsStore((s) => s.load);

  // Tout ce qui dépend du navigateur (IndexedDB, sessionStorage, taille
  // d'écran) est lu après le montage, jamais pendant le rendu serveur.
  useEffect(() => {
    restoreSession();
    loadSettings();

    const media = window.matchMedia(MOBILE_QUERY);
    const update = () => setMobile(media.matches);
    update();
    media.addEventListener("change", update);

    setMounted(true);
    return () => media.removeEventListener("change", update);
  }, [restoreSession, loadSettings]);

  const handleUnlock = () => {
    unlock();
    // Premier déverrouillage : on présente directement le portfolio
    if (useWindowManager.getState().windows.length === 0) {
      openPortfolio();
    }
  };

  if (!mounted) {
    return <div className={styles.boot} />;
  }

  if (mobile) {
    return (
      <div className={styles.mobile}>
        <ThemeManager />
        <p className={styles.mobileBanner}>
          <FontAwesomeIcon icon={faDesktop} />
          Ouvrez ce site sur ordinateur pour découvrir le portfolio en version
          bureau Windows.
        </p>
        <div className={styles.mobileApp}>
          <Portfolio standalone />
        </div>
      </div>
    );
  }

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault();
      }}
    >
      <ThemeManager />
      <Desktop />
      <TaskBar />
      <AnimatePresence>
        {locked && <LockScreen onUnlock={handleUnlock} />}
      </AnimatePresence>
    </div>
  );
}

export default Index;

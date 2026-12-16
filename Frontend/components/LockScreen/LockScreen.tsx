import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { AnimatePresence, motion } from "framer-motion";
import styles from "../../styles/LockScreen.module.css";
import { PROFILE } from "../../Data/portfolioData";
import { useSettingsStore } from "../../Data/SettingsStore";
import { resolveWallpaper } from "../../Data/wallpapers";

// Mot de passe de la session : l'adresse e-mail du propriétaire.
// Clin d'œil voulu : pour entrer, le visiteur tape mon contact.
// Un indice cliquable le remplit pour ne bloquer personne.
const PASSWORD = PROFILE.email;

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

// ============================================================
// Écran de verrouillage
// ------------------------------------------------------------
// 1er temps : heure et date en grand (comme Windows) ; un clic ou
// une touche fait apparaître la connexion. 2e temps : avatar, nom
// et mot de passe.
// ============================================================
function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const now = useNow();
  const wallpaper = useSettingsStore((s) => s.wallpaper);

  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<boolean>(false);
  const [shake, setShake] = useState<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // N'importe quelle touche ou clic révèle le formulaire
  useEffect(() => {
    if (showLogin) return;
    const reveal = () => setShowLogin(true);
    window.addEventListener("keydown", reveal);
    return () => window.removeEventListener("keydown", reveal);
  }, [showLogin]);

  useEffect(() => {
    if (showLogin) inputRef.current?.focus();
  }, [showLogin]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.trim().toLowerCase() === PASSWORD.toLowerCase()) {
      onUnlock();
    } else {
      setError(true);
      setShake((n) => n + 1);
    }
  };

  const time = now
    ? now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
    : "";
  const rawDate = now
    ? now.toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";
  // En français seul le premier mot prend une majuscule : « Mardi 15 décembre ».
  const date = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  return (
    <motion.div
      className={styles.lockScreen}
      style={{ background: resolveWallpaper(wallpaper) }}
      onClick={() => setShowLogin(true)}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.35 }}
    >
      <div className={`${styles.veil} ${showLogin ? styles.veilBlur : ""}`} />

      <AnimatePresence mode="wait">
        {!showLogin ? (
          <motion.div
            key="clock"
            className={styles.clock}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.3 }}
          >
            <p className={styles.time}>{time}</p>
            <p className={styles.date}>{date}</p>
            <p className={styles.hint}>
              Cliquez ou appuyez sur une touche pour vous connecter
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="login"
            className={styles.login}
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
          >
            <img src={PROFILE.avatar} alt="" className={styles.avatar} />
            <p className={styles.name}>{PROFILE.fullName}</p>
            <p className={styles.subtitle}>Portfolio · {PROFILE.role}</p>

            <motion.div
              key={shake}
              className={styles.field}
              animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
              transition={{ duration: 0.35 }}
            >
              <input
                ref={inputRef}
                className={styles.input}
                type="password"
                placeholder="Mot de passe"
                value={password}
                autoComplete="off"
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                aria-invalid={error}
                aria-describedby="lock-hint"
              />
              <button
                type="submit"
                className={styles.submit}
                aria-label="Se connecter"
              >
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
            </motion.div>

            {error && (
              <p className={styles.error} role="alert">
                Mot de passe incorrect. Utilisez l'indice ci-dessous.
              </p>
            )}

            <button
              type="button"
              id="lock-hint"
              className={styles.passwordHint}
              onClick={() => {
                setPassword(PASSWORD);
                setError(false);
                inputRef.current?.focus();
              }}
            >
              <FontAwesomeIcon icon={faCircleInfo} />
              <span>
                Indice : le mot de passe est mon adresse e-mail,{" "}
                <strong>{PROFILE.email}</strong> (cliquez pour la remplir)
              </span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default LockScreen;

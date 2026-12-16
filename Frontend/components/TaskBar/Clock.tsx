import { useEffect, useState } from "react";
import styles from "../../styles/TaskBar.module.css";
import { useSettingsStore } from "../../Data/SettingsStore";

// Horloge de la barre des tâches (heure + date, format français).
// Les secondes sont optionnelles (Paramètres > Date et heure).
function Clock() {
  const showSeconds = useSettingsStore((s) => s.showSeconds);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date()); // côté client uniquement (évite un écart SSR)
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return null;

  const time = now.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    second: showSeconds ? "2-digit" : undefined,
  });

  const date = now.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  const fullDate = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className={styles.clock} title={fullDate}>
      <span>{time}</span>
      <span>{date}</span>
    </div>
  );
}

export default Clock;

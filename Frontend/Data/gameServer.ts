// ============================================================
// Serveur de jeux en ligne (Backend/, en Python)
// ------------------------------------------------------------
// Commun au Puissance 4 et au Morpion. En développement : le serveur
// local. Sur le site hébergé : l'adresse donnée par
// NEXT_PUBLIC_GAME_SERVER_URL (wss://…). Sans elle, pas de mode en ligne :
// le navigateur du visiteur chercherait un serveur sur sa propre machine.
// ============================================================

export const GAME_SERVER_URL =
  process.env.NEXT_PUBLIC_GAME_SERVER_URL ||
  (process.env.NODE_ENV === "development" ? "ws://localhost:8765" : "");

export const ONLINE_AVAILABLE = GAME_SERVER_URL !== "";

// Hébergé gratuitement (Railway, offre Free), le serveur s'endort sans
// joueur : la première requête le relance en quelques secondes. Une requête
// HTTP sur /healthz suffit, et elle n'aboutit qu'une fois le serveur prêt.
const WAKE_TIMEOUT_MS = 90_000;

export async function wakeGameServer(): Promise<boolean> {
  if (!ONLINE_AVAILABLE) return false;

  const healthUrl = `${GAME_SERVER_URL.replace(/^ws/, "http").replace(/\/+$/, "")}/healthz`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WAKE_TIMEOUT_MS);

  try {
    const response = await fetch(healthUrl, { cache: "no-store", signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

import { TOTAL_ITEMS, getItem } from "./ecoKidMap";

const HISTORY_KEY = "ecokid:history";
const THEME_KEY = "ecokid:theme";

function safeRead(key, fallback) {
  try {
    if (typeof window === "undefined") return fallback;
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getHistory() {
  const list = safeRead(HISTORY_KEY, []);
  return Array.isArray(list) ? list.filter((entry) => entry && getItem(entry.id)) : [];
}

export function addDiscovery(id) {
  const item = getItem(id);
  if (!item) return { history: getHistory(), isNew: false };
  const history = getHistory();
  const isNew = !history.some((entry) => entry.id === id);
  const next = [
    { id: item.id, name: item.name, type: item.type, scannedAt: new Date().toISOString() },
    ...history,
  ].slice(0, 200);
  safeWrite(HISTORY_KEY, next);
  window.dispatchEvent(new Event("ecokid:history"));
  return { history: next, isNew };
}

export function clearHistory() {
  safeWrite(HISTORY_KEY, []);
  if (typeof window !== "undefined") window.dispatchEvent(new Event("ecokid:history"));
}

export function getStats(history = getHistory()) {
  const unique = new Set(history.map((entry) => entry.id));
  return { totalScans: history.length, uniqueCount: unique.size, total: TOTAL_ITEMS, unique };
}

export const BADGES = [
  { id: "curious", emoji: "🔍", name: "Curious Kid", description: "Discover your first item.", need: 1 },
  { id: "explorer", emoji: "🏅", name: "Explorer", description: "Discover 3 unique items.", need: 3 },
  { id: "naturalist", emoji: "🏆", name: "Naturalist", description: "Discover 5 unique items.", need: 5 },
  { id: "expert", emoji: "👑", name: "Eco Expert", description: "Discover all 10 items.", need: TOTAL_ITEMS },
];

export function getBadges(uniqueCount) {
  return BADGES.map((badge) => ({ ...badge, unlocked: uniqueCount >= badge.need }));
}

export function getTheme() {
  return safeRead(THEME_KEY, "light") === "dark" ? "dark" : "light";
}

export function setTheme(theme) {
  safeWrite(THEME_KEY, theme);
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }
}

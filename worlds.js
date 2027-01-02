// The list of worlds to choose from. Each has a name, a mode and a key: the name its save has in the browser's storage.

import { SAVE_KEYS } from "./world.js";

const LIST = "jcraft-worlds";
const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = list => { try { localStorage.setItem(LIST, JSON.stringify(list)); } catch { /* the list just isn't remembered */ } };
const NAMES = { creative: "Creative world", survival: "Survival world", deathcore: "Deathcore world", story: "Story world" };

// The worlds, the one played last coming first.
export function listWorlds() {
  let list = null;
  try { list = JSON.parse(read(LIST)); } catch { /* unreadable: look for the saves again */ }
  if (!Array.isArray(list)) list = [];
  list = list.filter(w => typeof w?.key === "string" && NAMES[w.mode] && typeof w.name === "string");
  // There used to be one world for each mode. Those keep their saves, and join the list.
  const last = read("jcraft-mode");
  for (const [mode, key] of Object.entries(SAVE_KEYS)) if (read(key) && !list.some(w => w.key === key)) list.push({ key, mode, name: NAMES[mode], played: mode === last ? 2 : 1 });
  return list.sort((a, b) => (b.played ?? 0) - (a.played ?? 0));
}
export function addWorld(name, mode) {
  const list = listWorlds(), wanted = name.trim().slice(0, 30) || "New world";
  let free = wanted;
  for (let n = 2; list.some(w => w.name === free); n++) free = `${wanted} ${n}`;
  const made = { key: `jcraft-world-${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`, mode, name: free, played: Date.now() };
  write([made, ...list]);
  return made;
}
export function updateWorld(key, changes) {
  const list = listWorlds(), found = list.find(w => w.key === key);
  if (!found) return;
  Object.assign(found, changes);
  write(list);
}
export function removeWorld(key) {
  const list = listWorlds().filter(w => w.key !== key);
  try { localStorage.removeItem(key); localStorage.removeItem(`${key}-moon`); } catch { /* nothing stored */ } // a Story world has a Moon too
  write(list);
}

// For example "today" or "3 days ago"
export function whenPlayed(played, now = Date.now()) {
  if (!(played > 1e6)) return "";
  const days = Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(played).setHours(0, 0, 0, 0)) / 864e5);
  return days <= 0 ? "played today" : days === 1 ? "played yesterday" : `played ${days} days ago`;
}

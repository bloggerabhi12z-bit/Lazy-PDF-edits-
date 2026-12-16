import { useMemo, useSyncExternalStore } from "react";
import { getTool } from "./tools-registry";

export const HISTORY_LIMIT = 50;
const CHANGED = "lazy-pdf:workspace-changed";
type ExportEntry = { slug: string; at: number };
type Workspace = { favorites: string[]; exports: ExportEntry[]; paused: boolean };

function isTool(slug: unknown): slug is string {
  return typeof slug === "string" && getTool(slug)?.status === "ready";
}

// Reconstruct only the allowed fields, including when reading old or malformed data.
export function parseWorkspace(raw: string | null | undefined): Workspace {
  const result: Workspace = { favorites: [], exports: [], paused: false };
  if (!raw) return result;
  try {
    const value = JSON.parse(raw);
    result.paused = value?.paused === true;
    if (Array.isArray(value?.favorites)) {
      for (const slug of value.favorites) {
        if (isTool(slug) && !result.favorites.includes(slug)) result.favorites.push(slug);
      }
    }
    if (Array.isArray(value?.exports)) {
      for (const entry of value.exports) {
        if (
          isTool(entry?.slug) &&
          Number.isSafeInteger(entry.at) &&
          entry.at > 0 &&
          entry.at <= 8640000000000000
        ) {
          result.exports.push({ slug: entry.slug, at: entry.at });
          if (result.exports.length >= HISTORY_LIMIT) break;
        }
      }
    }
  } catch {
    // A damaged local record must never prevent a tool from running.
  }
  return result;
}

const storageKey = (accountId: string) => "lazy-pdf:workspace:v1:" + accountId;
function read(accountId: string) {
  try {
    return localStorage.getItem(storageKey(accountId));
  } catch {
    return undefined;
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(CHANGED, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(CHANGED, refresh);
  };
}

export function useWorkspace(accountId: string) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(accountId),
    () => null,
  );
  return useMemo(() => ({ ...parseWorkspace(raw), blocked: raw === undefined }), [raw]);
}

type Change =
  | { type: "export"; slug: string }
  | { type: "favorite"; slug: string; saved: boolean }
  | { type: "pause"; paused: boolean }
  | { type: "clear" };

// Read just before writing so a change in another tab is respected. This API
// deliberately accepts no document, file name, download URL or account email.
export function updateWorkspace(accountId: string, change: Change): boolean {
  if (!accountId) return false;
  const raw = read(accountId);
  if (raw === undefined) return false;
  const data = parseWorkspace(raw);
  if (change.type === "clear") data.exports = [];
  else if (change.type === "pause") data.paused = change.paused;
  else if (!isTool(change.slug)) return false;
  else if (change.type === "favorite") {
    data.favorites = data.favorites.filter((item) => item !== change.slug);
    if (change.saved) data.favorites.unshift(change.slug);
  } else {
    if (data.paused) return true;
    data.exports.unshift({ slug: change.slug, at: Date.now() });
    data.exports = data.exports.slice(0, HISTORY_LIMIT);
  }
  try {
    const key = storageKey(accountId);
    if (!data.favorites.length && !data.exports.length && !data.paused)
      localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event(CHANGED));
    return true;
  } catch {
    return false;
  }
}

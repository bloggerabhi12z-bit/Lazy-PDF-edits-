export const THEME_STORAGE_KEY = "lazy-pdf-theme";
export type SiteTheme = "light" | "dark";

// Light is the default even when the operating system prefers dark.
export function resolveTheme(saved: unknown): SiteTheme {
  return saved === "dark" ? "dark" : "light";
}

// Runs in the document head before the first body paint. No system-theme lookup.
export const THEME_BOOTSTRAP = `(function(){var dark=false;try{dark=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})==="dark";}catch(e){}document.documentElement.classList.toggle("dark",dark);})();`;

export function readTheme(): SiteTheme {
  try { return resolveTheme(window.localStorage.getItem(THEME_STORAGE_KEY)); }
  catch { return resolveTheme(document.documentElement.classList.contains("dark") ? "dark" : null); }
}

export function applyTheme(theme: SiteTheme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#10141e" : "#f8f9fb");
}

export function saveTheme(theme: SiteTheme): void {
  applyTheme(theme);
  try { window.localStorage.setItem(THEME_STORAGE_KEY, theme); } catch { /* Keep the current theme when storage is blocked. */ }
}

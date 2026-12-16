import { getTool, getToolBySeoSlug } from "./tools-registry.ts";

export const PRIVACY_SETTINGS_EVENT = "lazy-pdf:privacy-settings";
export const PRIVACY_STORAGE_KEY = "lazy-pdf:analytics-consent:v1";
export const ANALYTICS_ID = "G-48LFDBW3WE";
export type AnalyticsChoice = "granted" | "denied";

export function parseAnalyticsChoice(value: unknown): AnalyticsChoice | null {
  return value === "granted" || value === "denied" ? value : null;
}

export function mayLoadAnalytics(choice: unknown): boolean {
  return parseAnalyticsChoice(choice) === "granted";
}

export function readAnalyticsChoice(): AnalyticsChoice | null {
  try { return parseAnalyticsChoice(window.localStorage.getItem(PRIVACY_STORAGE_KEY)); }
  catch { return null; }
}

export function saveAnalyticsChoice(choice: AnalyticsChoice): void {
  try { window.localStorage.setItem(PRIVACY_STORAGE_KEY, choice); }
  catch { /* Storage is optional; the current page retains the choice in memory. */ }
}

type GoogleWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  [key: `ga-disable-${string}`]: boolean | undefined;
};

let initialized = false;
let lastPage = "";
let currentPageReferrer = "";
const toolStartedAt = new Map<string, number>();

// Retain only the referring origin for attribution; never transmit its path,
// query, credentials or fragment (which may contain personal information).
function safeReferrerOrigin(referrer: string): string {
  try {
    const url = new URL(referrer);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin + "/" : "";
  } catch { return ""; }
}
const deniedAds = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" } as const;

export function applyAnalyticsChoice(choice: AnalyticsChoice | null): void {
  const w = window as unknown as GoogleWindow;
  if (!mayLoadAnalytics(choice)) {
    w[`ga-disable-${ANALYTICS_ID}`] = true;
    if (initialized) w.gtag?.("consent", "update", { ...deniedAds, analytics_storage: "denied" });
    lastPage = "";
    currentPageReferrer = "";
    toolStartedAt.clear();
    // Remove only Google Analytics first-party cookies, not login or editor data.
    try {
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.split("=")[0].trim();
        if (!/^_ga(?:_[A-Za-z0-9_]+)?$/.test(name)) continue;
        document.cookie = name + "=; Max-Age=0; path=/";
        if (location.hostname === "lazypdf.in" || location.hostname.endsWith(".lazypdf.in")) {
          document.cookie = name + "=; Max-Age=0; path=/; domain=lazypdf.in";
        }
      }
    } catch { /* Browser cookie restrictions may prevent deletion. */ }
    return;
  }
  w[`ga-disable-${ANALYTICS_ID}`] = false;
  if (initialized) {
    w.gtag?.("consent", "update", { ...deniedAds, analytics_storage: "granted" });
    return;
  }
  w.dataLayer = w.dataLayer || [];
  // Google tag consumes the Arguments object, including its array-like signature.
  // eslint-disable-next-line prefer-rest-params
  w.gtag = function () { w.dataLayer?.push(arguments); };
  w.gtag("consent", "default", { ...deniedAds, analytics_storage: "denied" });
  w.gtag("consent", "update", { ...deniedAds, analytics_storage: "granted" });
  w.gtag("js", new Date());
  w.gtag("config", ANALYTICS_ID, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
    page_location: w.location.origin + w.location.pathname,
    page_referrer: safeReferrerOrigin(document.referrer),
  });
  const script = document.createElement("script");
  script.id = "lazy-pdf-consented-analytics";
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + ANALYTICS_ID;
  document.head.appendChild(script);
  initialized = true;
}

export function trackConsentedPage(pathname: string): void {
  const w = window as unknown as GoogleWindow;
  if (!initialized || w[`ga-disable-${ANALYTICS_ID}`] || lastPage === pathname) return;
  // No query strings, hashes, file names or document contents in manual page views.
  if (/^\/(?:dashboard|auth|account|login|sign-in|api)(?:\/|$)/i.test(pathname)) return;
  currentPageReferrer = lastPage ? w.location.origin + "/" : safeReferrerOrigin(document.referrer);
  lastPage = pathname;
  w.gtag?.("event", "page_view", {
    page_location: window.location.origin + pathname,
    page_title: document.title,
    page_referrer: currentPageReferrer,
  });
  const parts = pathname.split("/").filter(Boolean);
  const tool = parts.length === 1 ? getToolBySeoSlug(parts[0]) :
    parts.length === 2 && parts[0] === "tools" ? getTool(parts[1]) : undefined;
  if (tool?.status === "ready") trackToolEvent("tool_opened", tool.slug);
}


export type ToolAnalyticsEvent = "tool_opened" | "file_rejected" | "file_selected" | "tool_started" | "tool_completed" | "tool_failed" | "tool_cancelled" | "tool_download_clicked" | "compression_completed";

// Send only fixed event names and controlled tool identifiers. Do not pass file
// names, document text, passwords, download URLs or arbitrary error messages.
export function trackToolEvent(
  event: ToolAnalyticsEvent,
  toolSlug: string,
  compression?: { savings: number; target: "met" | "missed" | "none"; output: "image_only" | "document"; mode: "high" | "balanced" | "extreme" },
): void {
  try {
    if (typeof window === "undefined" || !initialized) return;
    const w = window as unknown as GoogleWindow;
    if (w.location.hostname !== "lazypdf.in" && w.location.hostname !== "www.lazypdf.in") return;
    if (w[`ga-disable-${ANALYTICS_ID}`] || !w.gtag) return;
    const tool = getTool(toolSlug) ?? getToolBySeoSlug(toolSlug);
    if (!tool || tool.status !== "ready") return;
    const params: Record<string, string | number> = {
      tool_name: tool.slug,
      send_to: ANALYTICS_ID,
      page_location: w.location.origin + "/" + tool.seoSlug,
      page_referrer: currentPageReferrer || safeReferrerOrigin(document.referrer),
    };
    // Measure elapsed time only for paired, consented operations in this tab.
    // Do not send filenames, sizes, document contents, or exception text.
    if (event === "tool_started") toolStartedAt.set(tool.slug, performance.now());
    if (event === "tool_completed" || event === "tool_failed" || event === "tool_cancelled") {
      const startedAt = toolStartedAt.get(tool.slug);
      toolStartedAt.delete(tool.slug);
      if (startedAt !== undefined) {
        const duration = Math.round(performance.now() - startedAt);
        if (duration >= 0 && duration <= 3_600_000) params.processing_duration_ms = duration;
      }
    }
    if (event === "compression_completed" && compression) {
      const savings = Math.max(0, Math.min(100, compression.savings));
      params.savings_band = savings >= 90 ? "90_plus" : savings >= 75 ? "75_89" : savings >= 50 ? "50_74" : savings >= 10 ? "10_49" : "under_10";
      params.target_status = compression.target;
      params.output_method = compression.output;
      params.compression_mode = compression.mode;
    }
    try {const language=w.localStorage.getItem("lazy-pdf-language");if(language&&/^[a-z]{2,3}(?:-hans|-hant)?$/.test(language))params.site_language=language;}catch{ /* Language preference is optional. */ }
    w.gtag("event", event, params);
  } catch { /* Analytics must never interrupt document processing. */ }
}

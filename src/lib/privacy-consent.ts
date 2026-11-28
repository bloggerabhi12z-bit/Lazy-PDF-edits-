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
const deniedAds = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" } as const;

export function applyAnalyticsChoice(choice: AnalyticsChoice | null): void {
  const w = window as GoogleWindow;
  if (!mayLoadAnalytics(choice)) {
    w[`ga-disable-${ANALYTICS_ID}`] = true;
    if (initialized) w.gtag?.("consent", "update", { ...deniedAds, analytics_storage: "denied" });
    lastPage = "";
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
  w.gtag = function () { w.dataLayer?.push(arguments); };
  w.gtag("consent", "default", { ...deniedAds, analytics_storage: "denied" });
  w.gtag("consent", "update", { ...deniedAds, analytics_storage: "granted" });
  w.gtag("js", new Date());
  w.gtag("config", ANALYTICS_ID, {
    send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.id = "lazy-pdf-consented-analytics";
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + ANALYTICS_ID;
  document.head.appendChild(script);
  initialized = true;
}

export function trackConsentedPage(pathname: string): void {
  const w = window as GoogleWindow;
  if (!initialized || w[`ga-disable-${ANALYTICS_ID}`] || lastPage === pathname) return;
  // No query strings, hashes, file names or document contents in manual page views.
  if (/^\/(?:dashboard|auth|account|login|sign-in|api)(?:\/|$)/i.test(pathname)) return;
  lastPage = pathname;
  w.gtag?.("event", "page_view", {
    page_location: window.location.origin + pathname,
    page_title: document.title,
    page_referrer: "",
  });
}

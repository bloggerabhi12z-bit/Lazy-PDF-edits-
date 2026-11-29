import { SiteText } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  PRIVACY_SETTINGS_EVENT, PRIVACY_STORAGE_KEY,
  applyAnalyticsChoice, readAnalyticsChoice, saveAnalyticsChoice, trackConsentedPage,
  type AnalyticsChoice,
} from "@/lib/privacy-consent";

// Optional analytics only. Advertising consent will use a certified CMP.
export function PrivacyConsent() {
  const [choice, setChoice] = useState<AnalyticsChoice | null>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const pathname = useRouterState({ select: state => state.location.pathname });

  useEffect(() => {
    const stored = readAnalyticsChoice();
    setChoice(stored);
    setReady(true);
    const show = () => setOpen(true);
    const sync = (event: StorageEvent) => {
      if (event.key !== PRIVACY_STORAGE_KEY && event.key !== null) return;
      const next = readAnalyticsChoice();
      applyAnalyticsChoice(next);
      setChoice(next);
    };
    window.addEventListener(PRIVACY_SETTINGS_EVENT, show);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PRIVACY_SETTINGS_EVENT, show);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyAnalyticsChoice(choice);
    if (choice === "granted") trackConsentedPage(pathname);
  }, [ready, choice, pathname]);

  function choose(next: AnalyticsChoice) {
    saveAnalyticsChoice(next);
    applyAnalyticsChoice(next);
    setChoice(next);
    setOpen(false);
  }

  if (!ready || !open) return null;
  return (
    <aside aria-label="Privacy choices" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-xl border border-border bg-card p-4 text-foreground shadow-lg sm:bottom-5 sm:p-5" style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
      <h2 className="text-base font-semibold"><SiteText source={"Your privacy choices"}/></h2>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><SiteText source={"Optional analytics help us improve Lazy PDF. You can decline and still use every available tool for free. Advertising is not enabled."}/></p>
      <p className="mt-2 text-xs"><a href="/privacy-policy" className="underline underline-offset-4"><SiteText source={"Privacy policy"}/></a>{" · "}<a href="/cookies" className="underline underline-offset-4"><SiteText source={"Cookies policy"}/></a></p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" className="min-h-11 whitespace-normal" onClick={() => choose("denied")}><SiteText source={"Decline optional"}/></Button>
        <Button type="button" variant="outline" className="min-h-11 whitespace-normal" onClick={() => choose("granted")}><SiteText source={"Allow analytics"}/></Button>
      </div>
      <button type="button" className="mt-2 min-h-8 text-xs underline underline-offset-4" onClick={() => setOpen(false)}><SiteText source={"Close without changes"}/></button>
    </aside>
  );
}

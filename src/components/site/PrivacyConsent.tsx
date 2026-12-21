import { SiteText } from "@/lib/site-copy";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  PRIVACY_SETTINGS_EVENT, PRIVACY_STORAGE_KEY,
  applyAnalyticsChoice, readAnalyticsChoice, saveAnalyticsChoice, trackConsentedPage,
  type AnalyticsChoice,
} from "@/lib/privacy-consent";

const AnalyticsConsentContext = createContext<{
  showPrompt: boolean;
  choose: (choice: AnalyticsChoice) => void;
} | null>(null);

function AnalyticsChoiceButtons({ choose }: { choose: (choice: AnalyticsChoice) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal text-center" onClick={() => choose("denied")}>
        <SiteText source={"Decline optional"} />
      </Button>
      <Button type="button" variant="outline" className="h-auto min-h-11 whitespace-normal text-center" onClick={() => choose("granted")}>
        <SiteText source={"Allow analytics"} />
      </Button>
    </div>
  );
}

export function InlineAnalyticsConsent({ className = "" }: { className?: string }) {
  const consent = useContext(AnalyticsConsentContext);
  if (!consent?.showPrompt) return null;

  return (
    <aside aria-label="Optional analytics" className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 ${className}`}>
      <p className="flex-1 basis-56 text-sm leading-relaxed text-muted-foreground">
        <SiteText source={"Optional Google Analytics helps us understand which pages and tools people use."} />{" "}
        <a href="/privacy-policy" className="underline underline-offset-4"><SiteText source={"Privacy policy"} /></a>
      </p>
      <AnalyticsChoiceButtons choose={consent.choose} />
    </aside>
  );
}

// Optional analytics only. Advertising consent will use a certified CMP.
export function PrivacyConsent({ children }: { children: ReactNode }) {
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

  return (
    <AnalyticsConsentContext.Provider value={{ showPrompt: ready && choice === null && !open, choose }}>
      {children}
      {ready && open && (
        <aside aria-label="Privacy choices" className="fixed inset-x-3 bottom-3 z-40 mx-auto max-w-2xl rounded-xl border border-border bg-card p-4 text-foreground shadow-lg sm:bottom-5 sm:p-5" style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
          <h2 className="text-base font-semibold"><SiteText source={"Your privacy choices"}/></h2>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><SiteText source={"Optional analytics help us improve Lazy PDF. You can decline and still use every available tool for free. Advertising is not enabled."}/></p>
          <p className="mt-2 text-xs"><a href="/privacy-policy" className="underline underline-offset-4"><SiteText source={"Privacy policy"}/></a>{" · "}<a href="/cookies" className="underline underline-offset-4"><SiteText source={"Cookies policy"}/></a></p>
          <div className="mt-3"><AnalyticsChoiceButtons choose={choose} /></div>
          <button type="button" className="mt-2 min-h-8 text-xs underline underline-offset-4" onClick={() => setOpen(false)}><SiteText source={"Close without changes"}/></button>
        </aside>
      )}
    </AnalyticsConsentContext.Provider>
  );
}

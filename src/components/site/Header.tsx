import { SiteText, useSiteStrings } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, LogOut, Menu, Moon, Sun, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { AuthDialog } from "@/components/site/AuthDialog";
import { useAuth } from "@/components/site/AuthProvider";
import { Button } from "@/components/ui/button";
import { LanguagePicker } from "@/components/site/LanguagePicker";
import { signOutAccount } from "@/lib/firebase-auth";
import { applyTheme, readTheme, saveTheme, resolveTheme, THEME_STORAGE_KEY } from "@/lib/site-theme";

export function Header() {
  const t=useSiteStrings(["Use light theme","Use dark theme","Sign out","Toggle navigation"]);
  const { user, startAuth } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () => {
      const theme = readTheme();
      applyTheme(theme);
      setDark(theme === "dark");
    };
    sync();
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      const theme = resolveTheme(event.newValue);
      applyTheme(theme);
      setDark(theme === "dark");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = () => {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    saveTheme(next);
    setDark(next === "dark");
  };

  const signOut = async () => {
    try {
      await signOutAccount();
      toast.success("Signed out.");
      setMenuOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not sign out.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="group flex items-center gap-2.5" aria-label="Lazy PDF home">
            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-signal/25 bg-signal-soft p-0.5 shadow-[0_4px_12px_-6px_var(--signal)] transition-transform group-hover:-rotate-2 dark:border-white/20 dark:bg-white dark:shadow-[0_4px_14px_-8px_black]">
              <img src="/lazy-pdf-favicon.svg" alt="" width={44} height={44} className="h-full w-full object-cover" />
            </span>
            <span className="font-display text-xl font-semibold tracking-tight text-foreground">
              Lazy <span className="text-signal">PDF</span>
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm md:flex" aria-label="Primary navigation">
            <Link to="/tools" className="text-muted-foreground transition hover:text-foreground"><SiteText source={"All tools"}/></Link>
            <a href="/#features" className="text-muted-foreground transition hover:text-foreground"><SiteText source={"Features"}/></a>
            <a href="/#pricing" className="text-muted-foreground transition hover:text-foreground"><SiteText source={"Pricing"}/></a>
            <a href="/#faq" className="text-muted-foreground transition hover:text-foreground"><SiteText source={"FAQ"}/></a>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 md:ml-3"><LanguagePicker /></div>
          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={t(dark ? "Use light theme" : "Use dark theme")} title={t(dark ? "Use light theme" : "Use dark theme")}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</Button>
            {user ? (
              <>
                <Button asChild variant="outline"><Link to="/dashboard"><LayoutDashboard className="mr-2 h-4 w-4" /><SiteText source={"Dashboard"}/></Link></Button>
                <Button variant="ghost" size="icon" onClick={() => void signOut()} aria-label={t("Sign out")}><LogOut className="h-4 w-4" /></Button>
              </>
            ) : <Button variant="action" onClick={() => { startAuth(); setAuthOpen(true); }}><UserRound className="mr-2 h-4 w-4" /><SiteText source={"Sign in"}/></Button>}
          </div>
          <div className="flex shrink-0 items-center gap-1 md:hidden">
            <Button className="h-11 w-11" variant="ghost" size="icon" onClick={toggleTheme} aria-label={t(dark ? "Use light theme" : "Use dark theme")} title={t(dark ? "Use light theme" : "Use dark theme")}>{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</Button>
            <Button className="h-11 w-11" variant="ghost" size="icon" onClick={() => setMenuOpen(!menuOpen)} aria-label={t("Toggle navigation")} aria-expanded={menuOpen} aria-controls={menuOpen ? "mobile-navigation" : undefined}>{menuOpen ? <X /> : <Menu />}</Button>
          </div>
        </div>
        {menuOpen && (
          <div id="mobile-navigation" className="max-h-[70dvh] overflow-y-auto border-t border-border bg-background px-4 py-3 md:hidden">
            <nav className="grid gap-2 text-sm" aria-label="Mobile navigation">
              <Link to="/tools" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-secondary"><SiteText source={"All tools"}/></Link>
              <a href="/#features" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-secondary"><SiteText source={"Features"}/></a>
              <a href="/#pricing" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-secondary"><SiteText source={"Pricing"}/></a>
              <a href="/#faq" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-secondary"><SiteText source={"FAQ"}/></a>
              {user ? <><Link to="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-xl px-3 py-3 hover:bg-secondary"><SiteText source={"Dashboard"}/></Link><button type="button" onClick={()=>void signOut()} className="rounded-xl px-3 py-3 text-start hover:bg-secondary"><SiteText source="Sign out"/></button></> : <button onClick={() => { setMenuOpen(false); startAuth(); setAuthOpen(true); }} className="rounded-xl px-3 py-3 text-left hover:bg-secondary"><SiteText source={"Sign in"}/></button>}
            </nav>
          </div>
        )}
      </header>
      {authOpen && <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />}
    </>
  );
}

import { SiteText, useSiteStrings, LocalTranslationControl } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { LANGUAGE_CATALOG, LANGUAGE_STORAGE_KEY, getPublishedLanguage, getLanguage, LANGUAGE_CHANGE_EVENT } from "@/lib/languages";

export function LanguagePicker() {
  const t=useSiteStrings(["Choose a language","Search languages","Choose website language","Website languages"]);
  const path = useRouterState({ select: s => s.location.pathname });
  
  const [preferred, setPreferred] = useState("");
  const active = getPublishedLanguage(path.split("/")[1]) ?? getLanguage(preferred) ?? getPublishedLanguage("en")!;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    try { setPreferred(localStorage.getItem(LANGUAGE_STORAGE_KEY) || ""); } catch { /* optional preference */ }
    setOpen(false);
  }, [path]);
  function remember(code: string) {
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, code); } catch { /* optional preference */ }
    setPreferred(code); setOpen(false);
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
  }
  const q = query.trim().toLowerCase();
  const matches = LANGUAGE_CATALOG.filter(l => !q || (l.name + " " + l.native + " " + l.code).toLowerCase().includes(q));
  return <div className="relative shrink-0">
    <button type="button" className="inline-flex h-10 items-center gap-1.5 rounded-lg px-2 text-sm hover:bg-secondary focus-visible:outline-2" aria-label={t("Choose website language")} aria-expanded={open} onClick={() => { setOpen(!open); setQuery(""); }}><Globe className="h-5 w-5" aria-hidden="true"/><span className="hidden sm:inline">{active.native}</span></button>
    {open && <><button type="button" className="fixed inset-0 z-40 cursor-default" tabIndex={-1} aria-label="Close language selector" onClick={() => setOpen(false)}/><div role="dialog" aria-label={t("Website languages")} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} className="fixed inset-x-3 top-16 z-50 max-h-[75dvh] overflow-y-auto rounded-xl border border-border bg-card p-3 shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80">
      <label className="block text-sm font-semibold" htmlFor="language-search"><SiteText source={"Choose a language"}/></label>
      <input id="language-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Search languages")} className="my-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"/>
      <p className="mb-2 text-xs text-muted-foreground"><SiteText source="Static translations are available for key interface text. More website text can be translated on-device in supported browsers."/></p><div className="mb-3"><LocalTranslationControl/></div>
      {(["in","global"] as const).map(group => { const list=matches.filter(l=>l.group===group); return list.length ? <section key={group} className="mb-3"><h3 className="px-2 py-1 text-xs font-semibold text-muted-foreground">{group==="in"?"Indian languages":"International languages"}</h3>{list.map(l=>l.title ? <a key={l.code} href={l.code==="en"?"/":"/"+l.code} onClick={()=>remember(l.code)} className="flex min-h-10 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-secondary" aria-current={active.code===l.code?"page":undefined}><span lang={l.code} dir={l.dir}>{l.native}<span lang="en" dir="ltr" className="ml-2 text-xs text-muted-foreground">{l.name!==l.native?l.name:""}</span></span>{active.code===l.code?<span aria-label="Current language">✓</span>:preferred===l.code?<span className="text-xs">Saved</span>:null}</a> : <div key={l.code} className="flex items-center justify-between gap-2 px-2 py-2 text-sm text-muted-foreground"><span lang={l.code} dir={l.dir}>{l.native} <span lang="en" dir="ltr" className="text-xs">{l.name}</span></span><span className="text-xs">Planned</span></div>)}</section>:null;})}
      {!matches.length && <p className="p-2 text-sm"><SiteText source={"No matching languages."}/></p>}
    </div></>}
  </div>;
}

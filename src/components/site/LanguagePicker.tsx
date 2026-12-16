import { SiteText, useSiteStrings, LocalTranslationControl } from "@/lib/site-copy";
import { useHydrated } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useRouterState } from "@tanstack/react-router";
import { LANGUAGE_CATALOG, LANGUAGE_STORAGE_KEY, getPublishedLanguage, getLanguage, LANGUAGE_CHANGE_EVENT } from "@/lib/languages";

export function LanguagePicker() {
  const ready = useHydrated();
  const t=useSiteStrings(["Choose a language","Search languages","Choose website language","Website languages"]);
  const path = useRouterState({ select: s => s.location.pathname });
  
  const [preferred, setPreferred] = useState("");
  const active = getPublishedLanguage(path.split("/")[1]) ?? getLanguage(preferred) ?? getPublishedLanguage("en")!;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const trigger=useRef<HTMLButtonElement>(null);
  const searchInput=useRef<HTMLInputElement>(null);
  const [recent,setRecent]=useState<string[]>([]);
  useEffect(()=>{try{const values=JSON.parse(localStorage.getItem("lazy-pdf-recent-languages")||"[]");if(Array.isArray(values))setRecent(values.filter(v=>typeof v==="string").slice(0,5));}catch{ /* Ignore unavailable or invalid preference storage. */ }},[]);
  useEffect(()=>{if(!open)return;searchInput.current?.focus({preventScroll:true});const close=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus();}};document.addEventListener("keydown",close);return()=>document.removeEventListener("keydown",close);},[open]);
  useEffect(() => {
    try { setPreferred(localStorage.getItem(LANGUAGE_STORAGE_KEY) || ""); } catch { /* optional preference */ }
    setOpen(false);
  }, [path]);
  function remember(code: string) {
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, code); } catch { /* optional preference */ }
    const next=[code,...recent.filter(c=>c!==code)].slice(0,5);setRecent(next);try{localStorage.setItem("lazy-pdf-recent-languages",JSON.stringify(next));}catch{ /* Ignore unavailable or invalid preference storage. */ }
    setPreferred(code); setOpen(false); setQuery(""); trigger.current?.focus();
    window.dispatchEvent(new Event(LANGUAGE_CHANGE_EVENT));
    if(getPublishedLanguage(path.split("/")[1]) && path !== "/") window.location.assign(getPublishedLanguage(code) && code!=="en" ? "/"+code : "/");
  }
  const q = query.trim().toLowerCase();
  const matches = LANGUAGE_CATALOG.filter(l => !q || (l.name + " " + l.native + " " + l.code).toLowerCase().includes(q));
  return <div className="relative shrink-0">
    <button ref={trigger} disabled={!ready} type="button" className="inline-flex h-11 items-center gap-1.5 rounded-lg px-2 text-sm hover:bg-secondary focus-visible:outline-2" data-testid="language-picker" aria-label={t("Choose website language")} aria-expanded={open} onClick={() => { setOpen(!open); setQuery(""); }}><Globe className="h-5 w-5" aria-hidden="true"/><span className="hidden max-w-[100px] truncate lg:inline">{active.native}</span></button>
    {open && <><button type="button" className="fixed inset-0 z-40 cursor-default" tabIndex={-1} aria-label="Dismiss language selector" onClick={() => setOpen(false)}/><div role="dialog" aria-label={t("Website languages")} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} className="fixed inset-x-2 top-16 bottom-3 z-50 flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:bottom-auto sm:w-96 sm:max-h-[75dvh]"><div className="shrink-0 border-b border-border p-3"><div className="flex items-center justify-between gap-3"><span className="font-semibold"><SiteText source="Choose a language"/></span><button type="button" className="min-h-11 min-w-11 rounded-lg hover:bg-secondary" onClick={()=>{setOpen(false);trigger.current?.focus();}} aria-label="Close language selector">×</button></div>
      <label className="sr-only" htmlFor="language-search"><SiteText source={"Choose a language"}/></label>
      <input ref={searchInput} id="language-search" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Search languages")} className="my-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"/>
      </div><div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3"><p className="mb-2 text-xs text-muted-foreground"><SiteText source="Static translations are available for key interface text. More website text can be translated on-device in supported browsers."/></p><div className="mb-3"><LocalTranslationControl/></div>{!q&&recent.length>0&&<section className="mb-3"><h3 className="mb-1 text-xs font-semibold text-muted-foreground">Recently used</h3><div className="flex flex-wrap gap-2">{recent.map(code=>{const l=getLanguage(code);return l?<button key={code} type="button" className="min-h-11 rounded-lg border border-border px-3 text-sm" onClick={()=>remember(code)} lang={code} dir={l.dir}>{l.native}</button>:null;})}</div></section>}
      {(["in","global"] as const).map(group => { const list=matches.filter(l=>l.group===group); return list.length ? <section key={group} className="mb-3"><h3 className="px-2 py-1 text-xs font-semibold text-muted-foreground">{group==="in"?"Indian languages":"International languages"}</h3>{list.map(l=><button type="button" key={l.code} onClick={()=>remember(l.code)} className="flex w-full min-h-12 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-secondary text-start" aria-pressed={active.code===l.code}><span className="flex min-w-0 flex-wrap items-baseline gap-2"><bdi lang={l.code} dir={l.dir}>{l.native}</bdi><bdi lang="en" dir="ltr" className="text-xs text-muted-foreground">{l.name!==l.native?l.name:""}</bdi></span><span className="flex shrink-0 items-center gap-2">{!l.title&&<span className="text-xs text-muted-foreground">Limited · draft</span>}{active.code===l.code&&<span aria-label="Current language">✓</span>}</span></button>)}</section>:null;})}
      {!matches.length && <p className="p-2 text-sm"><SiteText source={"No matching languages."}/></p>}
    </div></div></>}
  </div>;
}

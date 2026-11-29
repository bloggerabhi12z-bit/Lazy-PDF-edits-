import { useEffect } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { LANGUAGE_STORAGE_KEY, LOCALIZED_TOOL_SLUGS, type Language } from "@/lib/languages";
import { getToolBySeoSlug } from "@/lib/tools-registry";

export function LocalizedDirectory({language}: {language:Language}) {
  useEffect(() => { try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language.code); } catch { /* optional preference */ } }, [language.code]);
  return <div className="min-h-screen"><Header/>
    <main lang={language.code} dir={language.dir} className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-center font-display text-3xl font-semibold sm:text-5xl">{language.title}</h1>
      <p lang="en" dir="ltr" className="mx-auto mt-4 max-w-2xl rounded-xl border border-border bg-secondary/40 p-3 text-center text-sm text-muted-foreground">Language preview: tool names and key buttons are translated. Advanced settings, error messages and detailed help are currently in English. All tools use the existing LazyPDF conversion engines.</p>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{LOCALIZED_TOOL_SLUGS.map((slug,i)=>{const tool=getToolBySeoSlug(slug); if (!tool || tool.status!=="ready") return null; return <a href={"/"+slug} key={slug} className="flex min-h-36 flex-col gap-3 rounded-xl border border-border bg-card p-4 hover:border-signal focus-visible:outline-2"><tool.icon aria-hidden="true" className="h-8 w-8 text-signal"/><h2 className="text-lg font-semibold">{language.tools?.[i]}</h2><span lang="en" dir="ltr" className="text-xs text-muted-foreground">{tool.name}</span></a>})}</div>
      <a href="/tools" lang="en" dir="ltr" className="mt-7 inline-flex rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary">All tools (English)</a>
    </main><Footer/></div>
}

import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SiteText, useSiteCopy, useSiteStrings } from "@/lib/site-copy";
import { parseCompressionSize } from "@/lib/compression-target";
import { searchHomeTools } from "@/lib/home-tool-search";
import { TOOLS, type ToolMeta } from "@/lib/tools-registry";

export function HomeToolSearch() {
  const navigate = useNavigate();
  const { lookup } = useSiteCopy();
  const t = useSiteStrings(["Search a tool, e.g. compress or merge", "Search PDF tools"]);
  const [query, setQuery] = useState("");
  const matches = searchHomeTools(query, TOOLS, lookup);
  const preset = parseCompressionSize(query);

  function destination(tool: ToolMeta) {
    return {
      to: "/$slug" as const,
      params: { slug: tool.seoSlug },
      search: tool.slug === "compress" && preset ? { maxSize: preset.target + preset.unit } : {},
    };
  }

  return (
    <form
      role="search"
      className="relative mt-4 max-w-xl"
      onSubmit={event => {
        event.preventDefault();
        if (matches[0]) void navigate(destination(matches[0]));
      }}
      onKeyDown={event => {
        if (event.key === "Escape") setQuery("");
      }}
    >
      <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
      <label htmlFor="home-tool-search" className="sr-only">{t("Search PDF tools")}</label>
      <Input
        id="home-tool-search"
        type="search"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder={t("Search a tool, e.g. compress or merge")}
        className="h-14 rounded-2xl border-stone-200 bg-white pl-12 pr-5 text-base shadow-lg shadow-stone-900/5 dark:border-border dark:bg-card"
      />
      {query.trim() && (
        <div className="absolute inset-x-0 top-full z-20 mt-1 max-h-72 overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
          {matches.length ? (
            <ul>
              {matches.map(tool => (
                <li key={tool.slug}>
                  <Link {...destination(tool)} className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4 py-3 hover:bg-secondary focus-visible:bg-secondary">
                    <span>
                      <strong className="block font-medium"><SiteText source={tool.name} /></strong>
                      <span className="text-sm text-muted-foreground">
                        {tool.slug === "compress" && preset
                          ? <><SiteText source="Maximum upload size" /> {preset.target} {preset.unit}</>
                          : <SiteText source={tool.tagline} />}
                      </span>
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p role="status" className="px-4 py-3 text-sm text-muted-foreground">
              <SiteText source="No matching tools. Try a task like merge or convert to PDF." />
            </p>
          )}
        </div>
      )}
    </form>
  );
}

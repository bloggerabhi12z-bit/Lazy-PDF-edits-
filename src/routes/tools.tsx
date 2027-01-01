import { SiteText, useSiteCopy, useSiteStrings } from "@/lib/site-copy";
import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { InlineAnalyticsConsent } from "@/components/site/PrivacyConsent";
import { TOOLS, PRIORITY_TOOL_SLUGS, CATEGORIES } from "@/lib/tools-registry";
import { ArrowRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/tools")({
  component: () => <Outlet />,
});

export function ToolsIndex() {
  const { lookup } = useSiteCopy();
  const t = useSiteStrings(["Search for a PDF tool", "Search PDF tools", "Tool categories"]);
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem("lazy-pdf-recent-tools") ?? "[]");
      setRecentSlugs(
        Array.isArray(stored)
          ? stored.filter((item): item is string => typeof item === "string").slice(0, 5)
          : [],
      );
    } catch {
      setRecentSlugs([]);
    }
  }, []);

  const rememberTool = (slug: string) => {
    const next = [slug, ...recentSlugs.filter((item) => item !== slug)].slice(0, 5);
    setRecentSlugs(next);
    try {
      localStorage.setItem("lazy-pdf-recent-tools", JSON.stringify(next));
    } catch {
      /* optional history */
    }
  };

  const normalizedQuery = query.trim().toLowerCase();
  const matches = (tool: (typeof TOOLS)[number]) =>
    !normalizedQuery ||
    `${tool.name} ${lookup(tool.name)} ${tool.tagline} ${lookup(tool.tagline)} ${tool.keywords.join(" ")}`
      .toLowerCase()
      .includes(normalizedQuery);
  const recentTools = recentSlugs
    .map((slug) => TOOLS.find((tool) => tool.status === "ready" && tool.slug === slug))
    .filter(Boolean) as typeof TOOLS;
  const rank = (slug: string) => {
    const i = PRIORITY_TOOL_SLUGS.indexOf(slug);
    return i < 0 ? PRIORITY_TOOL_SLUGS.length : i;
  };
  const allTools = TOOLS.filter((tool) => tool.status === "ready").sort(
    (a, b) => rank(a.slug) - rank(b.slug),
  );
  const visibleTools = allTools.filter((tool) => {
    const group = CATEGORIES.find((item) => item.label === activeCategory);
    return (!group || group.id === tool.category) && matches(tool);
  });

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-16">
        <section className="mx-auto max-w-4xl text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-signal">
            <SiteText source={"Lazy PDF toolkit"} />
          </div>
          <h1 className="mt-3 font-display text-3xl tracking-tight sm:text-6xl">
            <SiteText source={"Free online PDF tools"} />
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            <SiteText
              source={
                "Search by task or browse by category. Most tools work on your device. Word, Excel and PowerPoint to PDF send files up to 4 MB to our conversion service."
              }
            />
          </p>
        </section>

        <InlineAnalyticsConsent className="mx-auto mt-6 max-w-2xl" />
        <div className="relative mx-auto mt-8 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Search for a PDF tool")}
            aria-label={t("Search PDF tools")}
            className="h-12 rounded-full bg-card pl-11 shadow-sm"
          />
        </div>

        <div
          className="mt-8 flex gap-2 overflow-x-auto pb-2 lg:flex-wrap lg:justify-center"
          role="group"
          aria-label="Tool categories"
        >
          {["All", ...CATEGORIES.map((group) => group.label)].map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${activeCategory === category ? "border-foreground bg-foreground text-background" : "border-border bg-card text-muted-foreground hover:border-signal hover:text-foreground"}`}
            >
              <SiteText source={category} />
            </button>
          ))}
        </div>

        {activeCategory === "All" && !normalizedQuery && recentTools.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-2xl">
              <SiteText source={"Recent tools"} />
            </h2>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {recentTools.map((tool) => (
                <Link
                  key={tool.slug}
                  to="/$slug"
                  params={{ slug: tool.seoSlug }}
                  onClick={() => rememberTool(tool.slug)}
                  className="tool-surface min-w-44 p-4 hover:-translate-y-px hover:border-signal"
                >
                  <div className="text-sm font-semibold">
                    <SiteText source={tool.name} />
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    <SiteText source={tool.tagline} />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-10" aria-labelledby="tool-results-heading">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 id="tool-results-heading" className="font-display text-2xl">
              <SiteText
                source={activeCategory === "All" ? "All available tools" : activeCategory}
              />
            </h2>
            <span className="text-sm text-muted-foreground">{visibleTools.length} tools</span>
          </div>
          {visibleTools.length ? (
            <ToolGrid items={visibleTools} rememberTool={rememberTool} />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center text-muted-foreground">
              <SiteText source="No tools match that search." />{" "}
              <button
                type="button"
                className="underline text-signal"
                onClick={() => {
                  setQuery("");
                  setActiveCategory("All");
                }}
              >
                <SiteText source="Show all tools" />
              </button>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function ToolGrid({
  items,
  rememberTool,
}: {
  items: typeof TOOLS;
  rememberTool: (slug: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5">
      {items.map((tool) => (
        <Link
          key={tool.slug}
          to="/$slug"
          params={{ slug: tool.seoSlug }}
          onClick={() => rememberTool(tool.slug)}
          className="group relative flex min-h-40 min-w-0 flex-col rounded-xl border border-border bg-card p-3 sm:min-h-52 sm:p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-signal hover:shadow-lg"
        >
          <div
            className={`inline-grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${tool.accentClass}`}
          >
            <tool.icon className="h-5 w-5 text-ink" />
          </div>
          <div className="mt-5 font-display text-lg leading-tight">
            <SiteText source={tool.name} />
          </div>
          <p className="mt-2 text-sm leading-5 text-muted-foreground">
            <SiteText source={tool.tagline} />
          </p>
          <div className="mt-auto pt-4 text-sm font-semibold text-signal">
            <SiteText source={"Open tool"} />{" "}
            <ArrowRight className="ml-1 inline h-4 w-4 transition-transform group-hover:translate-x-1" />
          </div>
        </Link>
      ))}
    </div>
  );
}

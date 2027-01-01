import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { InlineAnalyticsConsent } from "@/components/site/PrivacyConsent";
import { Breadcrumbs, getBreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { POSTS, CATEGORIES, getAuthor, readingTime } from "@/lib/blog-data";
import { Calendar, Clock, Tag as TagIcon } from "lucide-react";
import { LANGUAGE_CATALOG, getPublishedLanguage } from "@/lib/languages";
import { LANGUAGE_ANNOUNCEMENT_SLUG, LANGUAGE_GUIDE_PREFIX } from "@/lib/language-blog";

export const Route = createFileRoute("/blog/")({
  head: () => {
    const canonical = "https://www.lazypdf.in/blog";
    return {
      meta: [
        { title: "PDF Blog — Tutorials, Tips & Guides | Lazy PDF" },
        {
          name: "description",
          content:
            "Practical PDF tutorials, original downloadable practice files, troubleshooting guides and privacy explanations from LazyPDF.",
        },
        { property: "og:title", content: "PDF Blog — Lazy PDF" },
        {
          property: "og:description",
          content: "Practical PDF tutorials, original practice files and document troubleshooting guides.",
        },
        { property: "og:url", content: canonical },
        { property: "og:type", content: "website" },
      ],
      links: [
        { rel: "canonical", href: canonical },
        {
          rel: "alternate",
          type: "application/rss+xml",
          title: "Lazy PDF Blog RSS",
          href: "/rss.xml",
        },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            name: "Lazy PDF Blog",
            url: canonical,
            blogPost: POSTS.filter((p) => !p.noindex).map((p) => ({
              "@type": "BlogPosting",
              headline: p.title,
              inLanguage: p.language ?? "en",
              url: `https://www.lazypdf.in/blog/${p.slug}`,
              datePublished: p.publishedAt,
            })),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(getBreadcrumbSchema([{ label: "Blog", to: "/blog" }])),
        },
      ],
    };
  },
  component: BlogIndex,
});

function BlogIndex() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const terms = search.toLowerCase().match(/[\p{L}\p{N}]+(?:\.[\p{N}]+)*/gu)?.filter(term => term !== "vs" && term !== "versus") ?? [];
  const sorted = POSTS.filter(
    (post) => {
      if (post.translationGroup || post.noindex || (category && post.category !== category)) return false;
      const searchable = [post.title, post.excerpt, ...post.tags].join(" ").toLowerCase();
      return terms.every(term => searchable.includes(term));
    },
  ).sort((a, b) => (b.updatedAt ?? b.publishedAt).localeCompare(a.updatedAt ?? a.publishedAt));

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-10">
        <Breadcrumbs items={[{ label: "Blog" }]} />

        <header className="mt-6">
          <h1 className="font-display text-5xl tracking-tight">The Lazy PDF Blog</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
            Tutorials, comparison guides, and productivity tips for working with PDFs.
          </p>
        </header>
        <InlineAnalyticsConsent className="mt-6" />

        <section aria-labelledby="practice-guides" className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-signal">LazyPDF Labs</p>
          <h2 id="practice-guides" className="mt-2 font-display text-2xl">Learn with original practice PDFs</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Try page rotation, form flattening and table extraction using synthetic documents with known expected results. No personal records or unverified performance claims.
          </p>
          <Link to="/blog/$slug" params={{ slug: "lazypdf-labs-practice-files" }} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-signal px-4 font-semibold text-signal-foreground">
            Explore practice files and exercises
          </Link>
          <p className="mt-4 text-sm text-muted-foreground">
            Guides are published by LazyPDF. For corrections, <Link to="/contact" className="font-medium text-signal underline">contact us</Link>.
          </p>
        </section>

        <div className="mt-8 space-y-4">
          <label className="block font-medium" htmlFor="guide-search">
            Find a PDF guide
          </label>
          <input
            id="guide-search"
            value={search}
            type="search"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Try forms, version or scanned text"
            className="min-h-11 w-full rounded-xl border border-border bg-card px-4"
          />
          <div role="group" aria-label="Guide categories" className="flex flex-wrap gap-2">
            {[{ slug: "", name: "All guides" }, ...CATEGORIES].map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={category === c.slug}
                onClick={() => setCategory(c.slug)}
                className="min-h-11 rounded-full border border-border bg-card px-4 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {c.name}
              </button>
            ))}
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {sorted.length} {sorted.length === 1 ? "guide" : "guides"}
          </p>
          {!sorted.length && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("");
              }}
              className="font-medium text-signal underline"
            >
              Clear filters and show all guides
            </button>
          )}
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {sorted.map((post) => {
            const author = getAuthor(post.authorSlug);
            const rt = readingTime(post.content);
            return (
              <Link
                key={post.slug}
                to="/blog/$slug"
                params={{ slug: post.slug }}
                className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-1 hover:border-signal hover:shadow-lg"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-signal">
                  {CATEGORIES.find((c) => c.slug === post.category)?.name ?? post.category}
                </div>
                <h2 className="mt-2 font-display text-2xl leading-snug group-hover:text-signal">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.excerpt}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {post.updatedAt ? "Updated " : ""}
                    {formatDate(post.updatedAt ?? post.publishedAt)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {rt} min read
                  </span>
                  {author && <span>By {author.name}</span>}
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {post.tags.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground"
                    >
                      <TagIcon className="h-2.5 w-2.5" />
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
        <section
          className="mt-8 rounded-2xl border border-border bg-card p-5 sm:p-6"
          aria-labelledby="language-guides-heading"
        >
          <h2 id="language-guides-heading" className="font-display text-2xl">
            Read about LazyPDF in your language
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            64 available language options; nine planned translations. Read the guide for your
            language or the full announcement.
          </p>
          <Link
            to="/blog/$slug"
            params={{ slug: LANGUAGE_ANNOUNCEMENT_SLUG }}
            className="mt-3 inline-block font-semibold text-signal underline"
          >
            Explore 60+ language options
          </Link>
          {(["in", "global"] as const).map((group) => (
            <div key={group} className="mt-5">
              <h3 className="font-semibold text-sm">
                {group === "in" ? "Indian languages" : "International languages"}
              </h3>
              <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {LANGUAGE_CATALOG.filter(
                  (l) => l.group === group && getPublishedLanguage(l.code),
                ).map((l) => (
                  <Link
                    key={l.code}
                    to="/blog/$slug"
                    params={{ slug: LANGUAGE_GUIDE_PREFIX + l.code }}
                    className="rounded-lg border border-border p-2.5 text-sm hover:border-signal"
                  >
                    <span lang={l.code} dir={l.dir} className="block font-semibold">
                      {l.native}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {l.name}
                      {!l.title ? " · Planned" : ""}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

import { SiteMarkdown } from "@/components/site/SiteMarkdown";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { marked } from "marked";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { InlineAnalyticsConsent } from "@/components/site/PrivacyConsent";
import { Breadcrumbs, getBreadcrumbSchema } from "@/components/site/Breadcrumbs";
import {
  getPost,
  getAuthor,
  getRelatedPosts,
  readingTime,
  extractHeadings,
  CATEGORIES,
  POSTS,
} from "@/lib/blog-data";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { getLanguage } from "@/lib/languages";
import { LANGUAGE_ANNOUNCEMENT_SLUG } from "@/lib/language-blog";

// Google documents ISO 639-1 language codes and optional script subtags.
// Other valid HTML language codes remain indexable without hreflang claims.
function alternateLanguageLinks(post: (typeof POSTS)[number]) {
  const supported = (code?: string) => !!code && (/^[a-z]{2}$/.test(code) || /^zh-han[st]$/.test(code));
  if (!post.translationGroup || post.noindex || !supported(post.language)) return [];
  const variants = POSTS.filter(p => p.translationGroup === post.translationGroup && !p.noindex && supported(p.language));
  return [...variants.map(p => ({ rel: "alternate", hrefLang: p.language === "zh-hans" ? "zh-Hans" : p.language === "zh-hant" ? "zh-Hant" : p.language!, href: "https://www.lazypdf.in/blog/" + p.slug })), { rel: "alternate", hrefLang: "x-default", href: "https://www.lazypdf.in/blog/lazy-pdf-guide-en" }];
}

// Auto-slugify H2 headings for anchor links matching extractHeadings()
const renderer = new marked.Renderer();
renderer.heading = ({ tokens, depth }) => {
  const text = tokens.map((t: { raw?: string; text?: string }) => t.raw ?? t.text ?? "").join("");
  if (depth === 2) {
    const id = text
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
    return `<h${depth} id="${id}">${text}</h${depth}>`;
  }
  return `<h${depth}>${text}</h${depth}>`;
};
marked.use({ renderer, gfm: true, breaks: false });

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { slug: post.slug };
  },
  head: ({ params, loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Post not found" }, { name: "robots", content: "noindex" }] };
    }
    const post = getPost(params.slug);
    if (!post) return { meta: [{ name: "robots", content: "noindex" }] };
    const author = getAuthor(post.authorSlug);
    const canonical = `https://www.lazypdf.in/blog/${post.slug}`;
    return {
      meta: [
        { title: `${post.title} | Lazy PDF Blog` },
        ...(post.noindex ? [{ name: "robots", content: "noindex,follow" }] : []),
        { name: "description", content: post.excerpt },
        { name: "author", content: author?.name ?? "Lazy PDF" },
        { property: "article:published_time", content: post.publishedAt },
        ...(post.updatedAt ? [{ property: "article:modified_time", content: post.updatedAt }] : []),
        { property: "og:title", content: post.title },
        { property: "og:description", content: post.excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: canonical },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: post.title },
        { name: "twitter:description", content: post.excerpt },
      ],
      links: [{ rel: "canonical", href: canonical }, ...alternateLanguageLinks(post)],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: post.title,
            inLanguage: post.language ?? "en",
            description: post.excerpt,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt ?? post.publishedAt,
            author: author ? { "@type": author.slug === "lazy-pdf-team" ? "Organization" : "Person", name: author.name, ...(author.slug === "lazy-pdf-team" ? { url: "https://www.lazypdf.in/about" } : {}) } : undefined,
            publisher: { "@type": "Organization", name: "Lazy PDF" },
            mainEntityOfPage: canonical,
            keywords: post.tags.join(", "),
          }),
        },
        {
          type: "application/ld+json",
          children: JSON.stringify(
            getBreadcrumbSchema([
              { label: "Blog", to: "/blog" },
              { label: post.title, to: `/blog/${post.slug}` },
            ]),
          ),
        },
      ],
    };
  },
  component: BlogPost,
});

function BlogPost() {
  const { slug } = Route.useLoaderData();
  const post = getPost(slug);
  if (!post) return null;
  const author = getAuthor(post.authorSlug);
  const category = CATEGORIES.find((c) => c.slug === post.category);
  const headings = extractHeadings(post.content);
  const related = getRelatedPosts(post);
  const rt = readingTime(post.content);
  const language = getLanguage(post.language ?? "en");

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-4xl px-6 py-10">
        <Breadcrumbs
          items={[
            { label: "Blog", to: "/blog" },
            { label: post.title },
          ]}
        />

        <article className="mt-6" lang={post.language ?? "en"} dir={language?.dir ?? "ltr"}>
          {post.translationGroup && <div lang="en" dir="ltr" className="mb-4 flex flex-wrap items-center gap-3 text-sm"><Link to="/blog/$slug" params={{slug:LANGUAGE_ANNOUNCEMENT_SLUG}} className="font-semibold text-signal underline">All language guides</Link>{post.noindex && <span className="text-muted-foreground">Provisional translation · language support planned</span>}</div>}
          <header>
            {category && (
              <div className="text-xs font-semibold uppercase tracking-wider text-signal">
                {category.name}
              </div>
            )}
            <h1 className="mt-2 font-display text-4xl leading-tight tracking-tight sm:text-5xl">
              {post.title}
            </h1>
            <p className="mt-3 text-lg text-muted-foreground">{post.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {author && <span>By {author.name}</span>}
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {post.updatedAt ? "Updated " : ""}{formatDate(post.updatedAt ?? post.publishedAt)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {rt} min read
              </span>
            </div>
          </header>
          <InlineAnalyticsConsent className="mt-6" />

          {post.slug === "pdf-version-differences-explained" && (
            <aside className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-5">
              <div><strong>Check your own PDF</strong><p className="mt-1 text-sm text-muted-foreground">See the declared version and page count on your device.</p></div>
              <Link to="/$slug" params={{ slug: "edit-pdf-metadata" }} className="inline-flex min-h-11 items-center rounded-lg bg-signal px-4 font-semibold text-signal-foreground">Check PDF version</Link>
            </aside>
          )}

          {headings.length > 2 && (
            <nav aria-label="Table of contents" className="mt-10 rounded-2xl border border-border bg-muted/20 p-5">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">On this page</div>
              <ol className="mt-3 space-y-1.5 text-sm">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="text-foreground hover:text-signal">
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <SiteMarkdown content={post.content} authorLanguage={post.language ?? "en"}
            className="prose prose-neutral mt-10 max-w-none prose-headings:font-display prose-headings:tracking-tight prose-headings:scroll-mt-24 prose-h2:mt-12 prose-h2:text-3xl prose-h3:mt-8 prose-h3:text-xl prose-table:block prose-table:overflow-x-auto prose-a:text-signal prose-a:underline prose-a:underline-offset-4 prose-p:leading-relaxed prose-li:leading-relaxed"
          />

          {author && (
            <aside className="mt-16 rounded-2xl border border-border bg-card p-6">
              <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">About the author</div>
              <div className="mt-2 font-display text-xl">{author.name}</div>
              <div className="text-sm text-muted-foreground">{author.role}</div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{author.bio}</p>
              {author.slug === "lazy-pdf-team" && <div className="mt-3 flex flex-wrap gap-4 text-sm"><Link to="/about" className="font-medium text-signal underline">About LazyPDF</Link><Link to="/contact" className="font-medium text-signal underline">Report a correction</Link><Link to="/blog/$slug" params={{ slug: "lazypdf-labs-practice-files" }} className="font-medium text-signal underline">Our practice files and testing approach</Link></div>}
            </aside>
          )}

          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <span key={t} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                  #{t}
                </span>
              ))}
            </div>
          )}
        </article>

        {related.length > 0 && (
          <section className="mt-16 border-t border-border pt-12">
            <h2 className="font-display text-2xl tracking-tight">Related articles</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {related.map((r) => (
                <Link
                  key={r.slug}
                  to="/blog/$slug"
                  params={{ slug: r.slug }}
                  className="group rounded-2xl border border-border bg-card p-5 hover:border-signal"
                >
                  <div className="font-display text-lg leading-snug group-hover:text-signal">{r.title}</div>
                  <p className="mt-2 text-sm text-muted-foreground">{r.excerpt}</p>
                  <div className="mt-3 inline-flex items-center text-xs font-medium text-signal">
                    Read <ArrowRight className="ml-1 h-3 w-3" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

// Keep POSTS import warning-free even if related lookup returns []
void POSTS;

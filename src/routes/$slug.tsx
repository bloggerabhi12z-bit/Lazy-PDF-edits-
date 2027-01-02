import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { getToolBySeoSlug, TOOLS } from "@/lib/tools-registry";
import { getToolSeo } from "@/lib/tool-seo";
import { buildToolSchemas } from "@/lib/tool-schemas";
import { getBreadcrumbSchema } from "@/components/site/Breadcrumbs";
import { ToolShell } from "@/components/site/ToolShell";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { renderTool } from "@/lib/render-tool";
import { getPublishedLanguage } from "@/lib/languages";
import { parseCompressionSize } from "@/lib/compression-target";
import { LocalizedDirectory } from "@/components/site/LocalizedDirectory";

export const Route = createFileRoute("/$slug")({
  validateSearch: (search: Record<string, unknown>): { maxSize?: string } => {
    const preset = parseCompressionSize(search.maxSize);
    return preset ? { maxSize: preset.target + preset.unit } : {};
  },
  loader: ({ params }) => {
    const language = getPublishedLanguage(params.slug);
    if (language && language.code !== "en") return { slug: params.slug, seoSlug: params.slug, locale: language.code };
    const tool = getToolBySeoSlug(params.slug);
    if (!tool) throw notFound();
    return { slug: tool.slug, seoSlug: tool.seoSlug, locale: null };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Page not found — Lazy PDF" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const language = loaderData.locale ? getPublishedLanguage(loaderData.locale) : undefined;
    if (language) return { meta: [{ title: `${language.title} | Lazy PDF` }, { name: "description", content: language.tools?.join(" · ") ?? "" }, { name: "robots", content: "noindex,follow" }], links: [{ rel: "canonical", href: `https://www.lazypdf.in/${language.code}` }] };
    const tool = getToolBySeoSlug(params.slug);
    if (!tool) return { meta: [{ name: "robots", content: "noindex" }] };
    const seo = getToolSeo(tool);
    const path = `/${tool.seoSlug}`;
    const url = `https://www.lazypdf.in${path}`;
    const schemas = buildToolSchemas(tool, seo, url);
    const breadcrumbSchema = getBreadcrumbSchema([
      { label: "PDF Tools", to: "/tools" },
      { label: tool.name, to: path },
    ]);
    return {
      meta: [
        { title: seo.metaTitle },
        ...(tool.status !== "ready" ? [{ name: "robots", content: "noindex" }] : []),
        { name: "description", content: seo.metaDescription },
        { name: "keywords", content: tool.keywords.join(", ") },
        { property: "og:title", content: seo.metaTitle },
        { property: "og:description", content: seo.metaDescription },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: seo.metaTitle },
        { name: "twitter:description", content: seo.metaDescription },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: tool.status === "ready" ? [
        { type: "application/ld+json", children: JSON.stringify(schemas.softwareApp) },
        { type: "application/ld+json", children: JSON.stringify(schemas.faqPage) },
        { type: "application/ld+json", children: JSON.stringify(schemas.howTo) },
        { type: "application/ld+json", children: JSON.stringify(breadcrumbSchema) },
      ] : [],
    };
  },
  component: ToolPage,
  notFoundComponent: SeoSlugNotFound,
});

function ToolPage() {
  const { slug, locale } = Route.useLoaderData();
  const { maxSize } = Route.useSearch();
  const language = locale ? getPublishedLanguage(locale) : undefined;
  if (language) return <LocalizedDirectory language={language}/>;
  const tool = TOOLS.find((t) => t.slug === slug);
  if (!tool) return null;
  return <ToolShell tool={tool} photoUploadLimit={tool.slug === "jpg-to-pdf" ? maxSize : undefined}>
    {renderTool(tool.slug, maxSize)}
  </ToolShell>;
}

function SeoSlugNotFound() {
  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-4xl">Page not found</h1>
        <p className="mt-2 text-muted-foreground">Try one of these popular PDF tools:</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {TOOLS.filter(t => t.status === "ready").slice(0, 12).map((t) => (
            <Link
              key={t.slug}
              to="/$slug"
              params={{ slug: t.seoSlug }}
              className="rounded-full border border-border bg-card px-4 py-1.5 text-sm hover:border-signal"
            >
              {t.name}
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}

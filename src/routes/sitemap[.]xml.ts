import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { TOOLS } from "@/lib/tools-registry";
import { POSTS } from "@/lib/blog-data";

const BASE_URL = "https://www.lazypdf.in";

// Dates of substantive tool updates, not build timestamps. Update only when
// the page content or functionality actually changes.
const TOOL_LASTMOD: Record<string, string> = {
  "jpg-to-pdf": "2027-01-02",
  "png-to-pdf": "2026-11-29",
  "pdf-to-word": "2026-12-30",
  "pdf-to-excel": "2026-12-30",
  "pdf-to-jpg": "2026-12-01",
  "pdf-to-png": "2026-12-01",
  "word-to-pdf": "2026-12-01",
  "excel-to-pdf": "2026-12-13",
  "compress-pdf": "2027-01-02",
  "rotate-pdf": "2026-12-24",
  "flatten-pdf": "2026-12-24",
  "edit-pdf-metadata": "2026-12-16",
  "unlock-pdf": "2026-12-01",
  "repair-pdf": "2026-12-01",
  "protect-pdf": "2026-12-01",
  "powerpoint-to-pdf": "2026-12-01",
  "merge-pdf": "2026-11-29",
  "split-pdf": "2026-11-29",
  "edit-pdf": "2026-12-16"
};

interface Entry {
  path: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {

        const staticEntries: Entry[] = [
          { path: "/", lastmod: "2026-12-16", changefreq: "weekly", priority: "1.0" },
          { path: "/tools", lastmod: "2026-12-16", changefreq: "weekly", priority: "0.9" },
          { path: "/blog", lastmod: "2026-12-16", changefreq: "weekly", priority: "0.8" },
          ...["/about", "/contact", "/security", "/privacy-policy", "/terms-and-conditions", "/cookies", "/press"].map(path => ({ path, ...(["/security", "/privacy-policy", "/cookies", "/terms-and-conditions", "/press"].includes(path) ? { lastmod: "2026-12-16" } : {}) })),
        ];

        // Each tool at its SEO URL (canonical). Skip /tools/{slug} — canonical
        // there points to /{seoSlug}, so we don't emit duplicate URLs.
        const toolEntries: Entry[] = TOOLS.filter((t) => t.status === "ready").map((t) => ({
          path: `/${t.seoSlug}`,
          lastmod: TOOL_LASTMOD[t.seoSlug],
          changefreq: "monthly",
          priority: "0.8",
        }));

        const blogEntries: Entry[] = POSTS.filter(p=>!p.noindex).map((p) => ({
          path: `/blog/${p.slug}`,
          changefreq: "monthly",
          priority: "0.7",
          lastmod: p.updatedAt ?? p.publishedAt,
        }));

        const all = [...new Map([...staticEntries, ...toolEntries, ...blogEntries].map(entry => [entry.path, entry])).values()];

        const urls = all
          .map((e) =>
            [
              `  <url>`,
              `    <loc>${BASE_URL}${e.path}</loc>`,
              e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
              e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
              e.priority ? `    <priority>${e.priority}</priority>` : null,
              `  </url>`,
            ]
              .filter(Boolean)
              .join("\n"),
          )
          .join("\n");

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});

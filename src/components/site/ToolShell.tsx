import { useEffect, type ReactNode } from "react";
import { ShieldCheck, Server } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { ResultPreview } from "@/components/site/ResultPreview";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ToolSeoContent } from "@/components/site/ToolSeoContent";
import { getTool, type ToolMeta } from "@/lib/tools-registry";
import { getToolSeo } from "@/lib/tool-seo";
import { publishResult } from "@/lib/result-store";

export function ToolShell({
  tool,
  children,
}: {
  tool: ToolMeta;
  children: ReactNode;
}) {
  useEffect(() => {
    publishResult(null);

    return () => publishResult(null);
  }, [tool.slug]);

  const seo = getToolSeo(tool);
  const serverAssisted = ["word-to-pdf", "excel-to-pdf"].includes(tool.slug);

  return (
    <div className="min-h-screen">
      <Header />

      <main
        id="top"
        className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8"
      >
        <Breadcrumbs
          items={[
            { label: "PDF Tools", to: "/tools" },
            { label: tool.name },
          ]}
        />

        <header className="mx-auto mt-4 flex max-w-3xl flex-col items-center gap-3 text-center sm:mt-10">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-signal-soft text-signal">
            <tool.icon className="h-6 w-6 text-ink" />
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {seo.h1}
            </h1>

            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {tool.description}
            </p>
          </div>
        </header>

        <div className="mt-4 min-w-0 sm:mt-9">{tool.status === "ready" ? children : <p role="status" className="rounded-xl border border-border p-6">This tool is still in development. Please explore our available PDF tools.</p>}</div>

        <div className="mx-auto mt-4 flex max-w-3xl items-start justify-center gap-2 px-2 text-center text-xs leading-relaxed text-muted-foreground sm:items-center">
          {serverAssisted ? <Server aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /> : <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{serverAssisted ? "Server-assisted conversion · Files up to 4 MB are sent to our conversion service." : "Processing depends on the selected tool. Optional cloud imports use our server."}</span>
        </div>

        <ResultPreview />
        <ToolTabs activeSlug={tool.slug} />

        <ToolSeoContent tool={tool} seo={seo} />
      </main>

      <Footer />
    </div>
  );
}

const toolTabs = [
  ["merge", "Merge"],
  ["split", "Split"],
  ["compress", "Compress"],
  ["edit", "Edit"],
  ["rotate", "Rotate"],
  ["sign", "Sign"],
  ["unlock", "Unlock"],
  ["protect", "Protect"],
] as const;

function ToolTabs({ activeSlug }: { activeSlug: string }) {
  return (
    <nav
      className="-mx-4 mt-6 border-b border-border sm:mx-0"
      aria-label="PDF tool navigation"
    >
      <div className="scrollbar-hide flex gap-1 overflow-x-auto px-4 pb-1 sm:px-0">
        {toolTabs.map(([slug, label]) => (
          <Link
            key={slug}
            to="/$slug"
            params={{ slug: getTool(slug)?.seoSlug ?? slug }}
            aria-current={slug === activeSlug ? "page" : undefined}
            className={`shrink-0 rounded-t-lg border-b-2 px-3.5 py-3 text-sm font-medium transition-colors ${
              slug === activeSlug
                ? "border-signal text-signal"
                : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
            }`}
          >
            {label}
          </Link>
        ))}

        <Link
          to="/tools"
          className="ml-auto shrink-0 rounded-t-lg border-b-2 border-transparent px-3.5 py-3 text-sm font-medium text-muted-foreground hover:border-border hover:text-foreground"
        >
          More tools
        </Link>
      </div>
    </nav>
  );
}
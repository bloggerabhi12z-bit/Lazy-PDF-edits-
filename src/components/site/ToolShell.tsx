import { SiteText } from "@/lib/site-copy";
import { Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { ShieldCheck, Server } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { InlineAnalyticsConsent } from "@/components/site/PrivacyConsent";
import { useLastResult, publishResult } from "@/lib/result-store";
const ResultPreview = lazy(() => import("@/components/site/ResultPreview").then(m => ({ default: m.ResultPreview })));
import { ToolFavorite } from "./ToolFavorite";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { ToolSeoContent } from "@/components/site/ToolSeoContent";
import type { ToolMeta } from "@/lib/tools-registry";
import { getToolSeo } from "@/lib/tool-seo";
import { trackToolEvent } from "@/lib/privacy-consent";
import { ToolFileDestinationContext } from "@/lib/pending-files";
import { useToolLanguage } from "@/lib/use-tool-language";
import { legacyNetlifyEnabled } from "@/lib/deployment-features";
import { parseCompressionSize, readTargetBytes } from "@/lib/compression-target";

function DeferredResultPreview({ toolSlug, photoUploadLimit }: { toolSlug: string; photoUploadLimit?: string }) {
  const result = useLastResult();
  if (!result) return null;
  return <Suspense fallback={<div className="mt-6 rounded-xl border border-border bg-card p-4" role="status"><p className="text-sm"><SiteText source={"Your file is ready. Preparing preview…"}/></p><a className="mt-2 inline-flex min-h-11 items-center font-semibold text-signal underline" href={result.url} download={result.name}><SiteText source={"Download file"}/></a></div>}><ResultPreview toolSlug={toolSlug} photoUploadLimit={photoUploadLimit} /></Suspense>;
}

export function ToolShell({
  tool,
  children,
  photoUploadLimit,
}: {
  tool: ToolMeta;
  children: ReactNode;
  photoUploadLimit?: string;
}) {
  useEffect(() => {
    publishResult(null);

    return () => publishResult(null);
  }, [tool.slug]);

  const localized = useToolLanguage(tool.seoSlug);
  if (tool.status !== "ready") {
    return (
      <div className="min-h-screen">
        <Header />
        <main className="mx-auto max-w-3xl px-6 py-16">
          <h1 className="font-display text-3xl">{tool.name} is in development</h1>
          <p className="my-4">This tool is unavailable. You can still use the other free PDF tools without an account.</p>
          <Link to="/tools" className="font-semibold text-signal underline">Browse available PDF tools</Link>
        </main>
        <Footer />
      </div>
    );
  }
  const seo = getToolSeo(tool);
  const photoTarget = parseCompressionSize(photoUploadLimit);
  const photoTargetBytes = photoTarget && readTargetBytes(photoTarget.target, photoTarget.unit);
  const serverAssisted = ["word-to-pdf", "excel-to-pdf", "powerpoint-to-pdf"].includes(tool.slug);

  return (
    <div className="min-h-screen">
      <Header />

      <main
        id="top"
        className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8"
      >
        <div className="flex min-h-11 items-center justify-between gap-2">
          <Breadcrumbs
            items={[
              { label: "PDF Tools", to: "/tools" },
              { label: tool.name },
            ]}
          />
          {!legacyNetlifyEnabled && <ToolFavorite tool={tool} />}
        </div>

        <header className="mx-auto mt-4 flex max-w-3xl flex-col items-center gap-3 text-center sm:mt-10">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-signal-soft text-signal">
            <tool.icon className="h-6 w-6 text-ink" />
          </div>

          <div className="min-w-0">
            <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {localized.action ? <span lang={localized.language.code} dir={localized.language.dir}>{localized.action}</span> : <SiteText source={seo.h1}/> }
            </h1>

            {localized.action && <p className="mt-1 text-sm text-muted-foreground">{tool.name} · Language preview</p>}
            <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              <SiteText source={tool.description}/>
            </p>
            {!!photoTargetBytes && <p className="mt-2 text-sm font-medium">
              <SiteText source="Selected upload limit" /> · {photoTargetBytes.toLocaleString("en-US")} <SiteText source="bytes" />
            </p>}
          </div>
        </header>

        <div className="mt-4 min-w-0 sm:mt-9">
          <ToolFileDestinationContext.Provider value={tool.seoSlug}>{children}</ToolFileDestinationContext.Provider>
        </div>

        <div className="mx-auto mt-4 flex max-w-3xl items-start justify-center gap-2 px-2 text-center text-xs leading-relaxed text-muted-foreground sm:items-center">
          {serverAssisted ? <Server aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" /> : <ShieldCheck aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />}
          <span><SiteText source={serverAssisted ? "Server-assisted conversion · Files up to 4 MB are sent to our conversion service." : tool.slug === "compress" ? "Local compression · PDF contents stay on your device. Input limit: 50 MB." : legacyNetlifyEnabled ? "Local document processing. Optional cloud imports use our server." : "Local document processing · Selected files stay on your device."}/></span>
        </div>

        <div onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a[download]")) trackToolEvent("tool_download_clicked", tool.slug);
        }}><DeferredResultPreview toolSlug={tool.seoSlug} photoUploadLimit={photoUploadLimit} /></div>

        <InlineAnalyticsConsent className="mx-auto mt-4 max-w-3xl" />
        <ToolSeoContent tool={tool} seo={seo} />
      </main>

      <Footer />
    </div>
  );
}

import { SiteText } from "@/lib/site-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check, Gauge, Layers3, LockKeyhole, MonitorSmartphone, ShieldCheck, WandSparkles, Zap } from "lucide-react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { HomeUpload } from "@/components/site/HomeUpload";
import { HomeToolSearch } from "@/components/site/HomeToolSearch";
import { getTool, PRIORITY_TOOL_SLUGS } from "@/lib/tools-registry";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { InlineAnalyticsConsent } from "@/components/site/PrivacyConsent";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Free PDF Tools Online – Edit, Compress & Convert | LazyPDF" }, { name: "description", content: "Edit, merge, split, compress, sign and convert PDFs online for free. Most tools run locally, without an account." }, { property: "og:title", content: "Free PDF Tools Online – Edit, Compress & Convert | LazyPDF" }, { property: "og:description", content: "Free PDF tools with local-first processing and clearly labelled server-assisted conversion." }, { name: "msvalidate.01", content: "6E0E63815179D038821D3378267A4A39" }, { property: "og:url", content: "https://www.lazypdf.in/" }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/" }] }),
  component: LandingPage,
});

const quickTools = ["merge", "compress", "edit", "jpg-to-pdf", "pdf-to-word", "rotate"].flatMap(slug => getTool(slug) ?? []);
const moreTools = PRIORITY_TOOL_SLUGS.flatMap(slug => quickTools.some(tool => tool.slug === slug) ? [] : getTool(slug) ?? []);
const faqs = [
  { q: "Do my PDFs leave my device?", a: "Most PDF tools run locally. Word, Excel and PowerPoint to PDF send your selected file to a conversion service. Editor drafts may remain in browser storage." },
  { q: "Which formats are supported?", a: "Lazy PDF works with PDF, JPG, PNG, DOCX, XLSX, PPTX, HTML, EPUB, ZIP exports, and plain text depending on the selected tool." },
  { q: "Is there a file size limit?", a: "Local tools accept files up to 200 MB by default, subject to device memory and tool-specific limits. Word, Excel and PowerPoint to PDF accept files up to 4 MB." },
  { q: "Do I need an account?", a: "No. Every PDF tool works without an account. Sign in if you want to save favorite tools and review recent exports in this browser." },
  { q: "How much does it cost?", a: "The complete browser toolkit is free. The account workspace is also free and optional." },
];

function LandingPage() {
  return <div className="min-h-screen"><a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-card focus:p-3 focus:text-foreground">Skip to main content</a><Header />
    <main id="main-content" tabIndex={-1}>
      <section className="relative bg-[#fbf7ee] px-4 py-6 sm:px-6 sm:py-10 dark:bg-background">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_18%,#fde4bd,transparent_45%)] dark:hidden" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-5 lg:grid-cols-[1fr_0.88fr] lg:gap-x-12">
          <div className="min-w-0">
            <h1 className="font-display text-3xl leading-[1.05] tracking-[-.045em] sm:text-5xl lg:text-6xl">
              <SiteText source="Free online PDF tools" />
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
              <SiteText source="Edit, merge, compress and convert PDFs without an account." />
            </p>
          </div>
          <div id="upload" className="min-w-0">
            <HomeUpload />
          </div>
          <nav aria-labelledby="home-popular-tools" className="min-w-0 lg:col-span-2">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3">
              <h2 id="home-popular-tools" className="font-display text-xl"><SiteText source="Popular tools" /></h2>
              <Link to="/tools" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-signal underline-offset-4 hover:underline">
                <SiteText source="All tools" />
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
              {quickTools.map(tool => (
                <Link key={tool.slug} to="/$slug" params={{ slug: tool.seoSlug }} className="flex min-h-12 min-w-0 items-center gap-2 rounded-xl border border-border bg-card px-2.5 py-2 text-sm font-medium transition hover:border-signal hover:text-signal sm:px-3">
                  <tool.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
                  <span className="min-w-0 [overflow-wrap:anywhere]"><SiteText source={tool.name} /></span>
                </Link>
              ))}
            </div>
          </nav>
          <HomeToolSearch />
          <InlineAnalyticsConsent />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10" aria-labelledby="home-more-tools">
        <h2 id="home-more-tools" className="font-display text-2xl"><SiteText source="More PDF tools" /></h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {moreTools.map(tool => (
            <Link key={tool.slug} to="/$slug" params={{ slug: tool.seoSlug }} className="group min-w-0 rounded-2xl border border-border bg-card p-3 shadow-sm transition hover:border-signal hover:shadow-lg sm:p-5">
              <div className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${tool.accentClass}`}><tool.icon aria-hidden="true" className="h-5 w-5 text-ink" /></div>
              <h3 className="mt-2 font-display text-lg"><SiteText source={tool.name} /></h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><SiteText source={tool.tagline} /></p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6" aria-labelledby="home-language-guides"><div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"><div><h2 id="home-language-guides" className="font-display text-2xl"><SiteText source={"PDF tools in 60+ language options"}/></h2><p className="mt-2 text-sm text-muted-foreground"><SiteText source={"Choose your language for key tool controls and read our guides in Marathi, Hindi, Spanish, Filipino and more. Full translations are still in progress."}/></p></div><Link to="/blog/$slug" params={{slug:"lazypdf-60-plus-languages"}} className="inline-flex shrink-0 items-center font-semibold text-signal underline underline-offset-4"><SiteText source={"Explore language guides"}/> <ArrowRight className="ml-2 h-4 w-4"/></Link></div></section>

      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6" aria-labelledby="home-pdf-guides">
        <h2 id="home-pdf-guides" className="font-display text-2xl">PDF help and practical guides</h2>
        <p className="mt-2 text-sm text-muted-foreground">Find the right tool for common document problems, then follow the steps to check your result.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["make-pdf-smaller-than-1mb", "Compress a PDF to under 1 MB", "Set a size target for an upload and check the exact byte count.", "compress-pdf", "Compress PDF"],
            ["make-existing-scan-searchable", "Make a scanned PDF searchable", "Use OCR to find text in scans and check names and numbers.", "ocr-pdf", "OCR PDF"],
            ["compress-pdf-for-job-application-email", "Compress a resume or application PDF", "Meet an upload size limit while keeping text readable.", "compress-pdf", "Compress PDF"],
            ["how-to-rotate-pdf-pages-permanently", "Rotate PDF pages permanently", "Fix sideways scans and save the corrected orientation.", "rotate-pdf", "Rotate PDF"],
            ["how-to-flatten-a-pdf", "Flatten PDF forms", "Understand form flattening and when to keep the editable original.", "flatten-pdf", "Flatten PDF"],
            ["common-pdf-error-messages-explained", "Fix common PDF errors", "Troubleshoot damaged files, fonts and password prompts.", "repair-pdf", "Repair PDF"],
          ].map(([slug, title, description, toolSlug, toolName]) => <article key={slug} className="flex flex-col rounded-xl border border-border bg-card p-4 hover:border-signal"><h3 className="font-semibold">{title}</h3><p className="mt-2 flex-1 text-sm text-muted-foreground">{description}</p><div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2"><Link to="/$slug" params={{slug: toolSlug}} className="inline-flex min-h-10 items-center text-sm font-semibold text-signal underline underline-offset-4">{toolName} <ArrowRight aria-hidden="true" className="ml-1 h-4 w-4"/></Link><Link to="/blog/$slug" params={{slug}} className="inline-flex min-h-10 items-center text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4" aria-label={`Read guide: ${title}`}>Read guide</Link></div></article>)}
        </div>
        <Link to="/blog" className="mt-4 inline-flex text-sm font-medium text-signal underline underline-offset-4">Browse all PDF guides</Link>
      </section>

      <section id="features" className="bg-primary px-4 py-20 text-primary-foreground sm:px-6"><div className="mx-auto max-w-7xl"><div className="max-w-2xl"><div className="text-xs font-semibold uppercase tracking-[.2em] text-primary-foreground"><SiteText source={"Why Lazy PDF"}/></div><h2 className="mt-3 font-display text-4xl sm:text-5xl"><SiteText source={"Fast enough to disappear into your workflow."}/></h2></div><div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{[{ icon: ShieldCheck, title: "Private by design", text: "Most PDF processing happens locally; Office conversion uses a server." }, { icon: Gauge, title: "Immediate output", text: "No upload queue or server round-trip for standard tools." }, { icon: WandSparkles, title: "Real manipulation", text: "Available tools create document or data exports. Upcoming tools are labelled." }, { icon: MonitorSmartphone, title: "Any modern device", text: "Responsive controls work across desktop and mobile browsers." }].map((item) => <div key={item.title}><item.icon className="h-6 w-6 text-primary-foreground" /><h3 className="mt-5 text-lg font-semibold"><SiteText source={item.title}/></h3><p className="mt-2 text-sm leading-relaxed text-primary-foreground/90"><SiteText source={item.text}/></p></div>)}</div></div></section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20"><div className="grid gap-6 lg:grid-cols-3">{[{ icon: Layers3, title: "Organize", text: "Merge, split, reorder, rotate, extract, and delete pages with precise controls." }, { icon: Zap, title: "Convert", text: "Move between PDF, Office, image, HTML, EPUB, text, and archive formats." }, { icon: LockKeyhole, title: "Finish securely", text: "Sign, redact, protect, unlock, flatten, watermark, and repair documents." }].map((item, index) => <div key={item.title} className="rounded-[1.75rem] border border-border bg-card p-7"><span aria-hidden="true" className="font-display text-5xl text-muted-foreground">0{index + 1}</span><item.icon className="mt-6 h-6 w-6 text-signal" /><h2 className="mt-4 font-display text-2xl"><SiteText source={item.title}/></h2><p className="mt-2 leading-relaxed text-muted-foreground"><SiteText source={item.text}/></p></div>)}</div></section>

      <section id="pricing" className="px-4 py-10 sm:px-6 sm:py-20"><div className="mx-auto max-w-5xl rounded-[2.5rem] border border-border bg-card p-8 shadow-2xl shadow-ink/5 sm:p-12"><div className="grid gap-10 lg:grid-cols-[1fr_.8fr]"><div><div className="text-xs font-semibold uppercase tracking-[.2em] text-signal"><SiteText source={"Simple pricing"}/></div><h2 className="mt-3 font-display text-4xl sm:text-5xl"><SiteText source={"The complete toolkit is free."}/></h2><p className="mt-4 max-w-xl text-muted-foreground"><SiteText source={"Use available tools for free, subject to file-size, device and conversion-service limits. An account is optional."}/></p></div><div className="rounded-3xl bg-secondary p-6"><div className="text-sm font-medium"><SiteText source={"Private Free"}/></div><div className="mt-2 font-display text-5xl">$0</div><div className="text-sm text-muted-foreground"><SiteText source={"No card. No trial clock."}/></div><div className="mt-6 grid gap-3 text-sm">{["Available PDF and conversion tools", "No mandatory account", "Local-first document processing", "No watermarks added"].map((item) => <span key={item} className="flex gap-2"><Check className="h-4 w-4 text-signal" />{item}</span>)}</div></div></div></div></section>

      <section id="faq" className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-20"><div className="text-xs font-semibold uppercase tracking-[.2em] text-signal"><SiteText source={"FAQ"}/></div><h2 className="mt-2 font-display text-4xl sm:text-5xl"><SiteText source={"Clear answers, before you upload."}/></h2><Accordion type="single" collapsible className="mt-8">{faqs.map((item, index) => <AccordionItem key={item.q} value={`faq-${index}`}><AccordionTrigger className="text-left"><SiteText source={item.q}/></AccordionTrigger><AccordionContent className="leading-relaxed text-muted-foreground"><SiteText source={item.a}/></AccordionContent></AccordionItem>)}</Accordion></section>
    </main><Footer /></div>;
}

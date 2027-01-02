import { SiteText } from "@/lib/site-copy";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, Shield, Zap, HelpCircle } from "lucide-react";
import type { ToolMeta } from "@/lib/tools-registry";
import { getRelatedTools, getPopularTools } from "@/lib/tools-registry";
import type { ToolSeo } from "@/lib/tool-seo";
import { uploadSizePresets } from "@/lib/compression-target";

const GUIDE_LINKS: Record<string, { slug: string; label: string }[]> = {
  metadata: [{ slug: "pdf-version-differences-explained", label: "PDF 1.4, 1.7 and 2.0 compatibility" }, {slug: "how-to-view-edit-pdf-metadata", label: "How to check PDF properties before sharing"}],
  merge: [{ slug: "how-to-merge-pdf-files", label: "How to merge files in the right order" }],
  split: [{ slug: "how-to-split-pdf-pages", label: "How to split a PDF into smaller files" }],
  "pdf-to-word": [{ slug: "how-to-convert-pdf-to-word", label: "Choose editable text or preserve the page layout" }],
  ocr: [
    { slug: "make-existing-scan-searchable", label: "Make a scanned PDF searchable and check the text" },
    { slug: "ocr-marathi-scanned-pdf", label: "Recognize Marathi and mixed Marathi-English text" },
    { slug: "what-is-ocr-how-does-it-work", label: "How optical character recognition works" },
  ],
  "fill-forms": [{ slug: "how-to-flatten-a-pdf", label: "Save a fixed copy of a completed form" }],
  "scan-to-pdf": [{ slug: "how-to-scan-documents-with-phone-to-pdf", label: "Get clearer scans from a phone camera" }],
  "extract-images": [{ slug: "how-to-extract-images-from-pdf", label: "Extract a picture or save the whole page" }],
  "excel-to-pdf": [{ slug: "convert-excel-to-pdf-guide", label: "Convert Excel to PDF without cutting off columns" }],
  "jpg-to-pdf": [{ slug: "how-to-convert-jpg-images-to-pdf", label: "Turn JPG photos and scanned pages into a PDF" }],
  "pdf-to-excel": [{ slug: "how-to-convert-pdf-to-excel-extract-tables", label: "Check tables extracted from a PDF" }],
  unlock: [{ slug: "how-to-remove-password-from-pdf", label: "How to remove a known PDF password" }],
  "word-to-pdf": [{ slug: "convert-word-to-pdf-formatting", label: "Convert DOCX to PDF and check formatting" }],
  "pdf-to-png": [{ slug: "how-to-convert-pdf-to-png", label: "How to convert PDF pages to PNG" }],
  rotate: [
    { slug: "how-to-rotate-pdf-pages-permanently", label: "How to rotate PDF pages permanently" },
    { slug: "rotate-alternate-pdf-pages", label: "Fix upside-down pages in a double-sided scan" },
  ],
  flatten: [
    { slug: "how-to-flatten-a-pdf", label: "How to flatten PDF forms and pages" },
    { slug: "pdf-form-fields-disappear", label: "Find missing form answers before flattening" },
  ],
  repair: [{ slug: "common-pdf-error-messages-explained", label: "Troubleshoot common PDF errors" }, { slug: "pdf-version-differences-explained", label: "Understand PDF version compatibility" }],
  protect: [{ slug: "can-you-stop-someone-from-screenshotting-a-pdf", label: "Understand the limits of PDF screenshot protection" }],
  "powerpoint-to-pdf": [{ slug: "how-to-convert-powerpoint-to-pdf", label: "How to convert PPTX slides to PDF" }],
  "pdf-to-jpg": [{ slug: "convert-pdf-to-instagram-carousel-images", label: "Convert a PDF into Instagram carousel images" }],
};

interface Props {
  tool: ToolMeta;
  seo: ToolSeo;
}

export function ToolSeoContent({ tool, seo }: Props) {
  const related = getRelatedTools(tool);
  const popular = getPopularTools();
  const guides = GUIDE_LINKS[tool.slug] ?? [];

  return (
    <div className="mt-16 space-y-16">
      {/* Introduction */}
      {seo.intro !== tool.description && <section aria-labelledby="about-heading">
        <h2 id="about-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source={"About "+tool.name}/>
        </h2>
        <div className="mt-4 space-y-4 text-base leading-relaxed text-muted-foreground">
          {seo.intro.split("\n\n").map((para, i) => (
            <p key={i}><SiteText source={para}/></p>
          ))}
        </div>
      </section>}

      {tool.slug === "jpg-to-pdf" && <section aria-labelledby="jpg-upload-size">
        <h2 id="jpg-upload-size" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source="Fit your photo PDF to an upload size limit" />
        </h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          <SiteText source="Convert your photos and check the PDF size in the preview. If the file is too large, choose a size limit and select Open in Compress PDF. The generated PDF carries over in the same tab." />
        </p>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          <SiteText source="Choose the limit shown on your upload form. Compress PDF accepts generated PDFs up to 50 MB. Check the output size and zoom in on small text, stamps and signatures before submitting." />
        </p>
        <Link to="/blog/$slug" params={{ slug: "how-to-convert-jpg-images-to-pdf" }} hash="try-it-with-two-practice-photos" className="mt-4 inline-block font-medium text-signal underline underline-offset-4">
          <SiteText source="Try the photo-to-PDF upload example" />
        </Link>
      </section>}

      {tool.slug === "compress" && <section aria-labelledby="compression-size-guide">
        <h2 id="compression-size-guide" className="font-display text-2xl tracking-tight sm:text-3xl"><SiteText source={"Choose the right PDF size for your upload"}/></h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><SiteText source={"These are example targets, not universal requirements or guaranteed results. Always follow the receiving website's instructions."}/></p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["10 KB", "An unusually strict limit. Even a single page may be too large or unreadable."],
            ["50 KB", "A small single-page document when the source is simple."],
            ["100 KB", "A compact certificate or form; check small text and stamps."],
            ["200 KB", "More room for a scan, a marksheet or a short document."],
            ["500 KB", "A less restrictive limit for documents with images or multiple pages."],
            ["1 MB", "A more flexible target for multi-page documents, subject to content."],
          ].map(([size, description]) => <div key={size} className="rounded-xl border border-border bg-card p-4"><h3 className="font-semibold">{size}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground"><SiteText source={description}/></p></div>)}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground"><SiteText source={"For searchable documents, start with structural optimization. For image-heavy files, stronger compression may help, but it can remove interactive features and blur small text. Keep the original."}/></p>
        <ul aria-label="Set a compression target" className="mt-5 flex flex-wrap gap-2">
          {uploadSizePresets.map(({ value, label }) => <li key={value}>
            <Link to="/$slug" params={{ slug: "compress-pdf" }} search={{ maxSize: value }} hash="top"
              className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium hover:border-signal">
              <SiteText source={label} />
            </Link>
          </li>)}
        </ul>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 text-sm">
          <a href="#top" className="font-semibold text-signal underline underline-offset-4"><SiteText source={"Choose a target in the compressor"}/></a>
          <Link to="/blog/$slug" params={{ slug: "make-pdf-smaller-than-1mb" }} className="font-semibold text-signal underline underline-offset-4"><SiteText source="How to compress a PDF under 1 MB"/></Link>
          <Link to="/blog/$slug" params={{ slug: "compress-pdf-to-100kb-or-200kb" }} className="font-semibold text-signal underline underline-offset-4"><SiteText source="How to compress a PDF to 100 KB or 200 KB"/></Link>
          <a href="/blog/compress-pdf-without-losing-quality" className="font-semibold text-signal underline underline-offset-4"><SiteText source={"How to reduce PDF size while preserving quality"}/></a>
          <a href="/blog/compress-pdf-for-job-application-email" className="font-semibold text-signal underline underline-offset-4"><SiteText source={"Compress a resume for job applications"}/></a>
        </div>
      </section>}

      {tool.slug === "excel-to-pdf" && <section aria-labelledby="excel-print-layout">
        <h2 id="excel-print-layout" className="font-display text-2xl tracking-tight sm:text-3xl"><SiteText source="Excel to PDF: choose a readable print layout"/></h2>
        <p className="mt-3 text-muted-foreground"><SiteText source="The right settings depend on how wide and long your workbook is. The PDF represents printed pages, not an editable spreadsheet."/></p>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ["Wide tables", "Choose landscape and fit to width for reports with many columns. If text is still too small, try a larger paper size."],
            ["Long reports", "Fit to width lets rows continue on later pages. Avoid shrinking a long table onto one page just to reduce the page count."],
            ["Prepared workbooks", "Use original print settings when you have already defined print areas and page breaks in Excel. Check the resulting PDF against your workbook."],
          ].map(([title, body]) => <div key={title} className="rounded-xl border border-border bg-card p-4"><h3 className="font-semibold"><SiteText source={title}/></h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground"><SiteText source={body}/></p></div>)}
        </div>
        <h3 className="mt-5 font-semibold"><SiteText source="Before sharing your exported PDF"/></h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground"><SiteText source="Check that the first and last columns, sheet headings, totals and final rows are visible. If the file exceeds the 4 MB Office input limit, save a smaller copy of the workbook with only the sheets you need. Files are sent to the conversion service; do not upload confidential workbooks unless you are authorized to do so."/></p>
        <p className="mt-3 text-sm"><Link to="/$slug" params={{slug:"pdf-to-excel"}} className="font-medium text-signal underline underline-offset-4"><SiteText source="Need to extract a table from a PDF instead? Try PDF to Excel."/></Link></p>
      </section>}

      {guides.length > 0 && <section aria-labelledby="tool-guides">
        <h2 id="tool-guides" className="font-display text-2xl tracking-tight">Step-by-step PDF guides</h2>
        <ul className="mt-3 space-y-2">
          {guides.map(guide => <li key={guide.slug}><Link to="/blog/$slug" params={{slug: guide.slug}} className="font-medium text-signal underline underline-offset-4">{guide.label}</Link></li>)}
        </ul>
      </section>}

      {/* Benefits */}
      {seo.benefits.length > 0 && <section aria-labelledby="benefits-heading">
        <h2 id="benefits-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source={"Why choose "+tool.name}/>
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {seo.benefits.map((b) => (
            <div key={b.title} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-signal-soft text-signal">
                <Shield className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-lg"><SiteText source={b.title}/></h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><SiteText source={b.body}/></p>
            </div>
          ))}
        </div>
      </section>}

      {/* Features */}
      {seo.features.length > 0 && <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source="Features"/>
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {seo.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-signal" />
              <span className="text-foreground/90"><SiteText source={f}/></span>
            </li>
          ))}
        </ul>
      </section>}

      {/* How to */}
      <section aria-labelledby="howto-heading">
        <h2 id="howto-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source={"How to use "+tool.name}/>
        </h2>
        <ol className="mt-6 space-y-4">
          {seo.howTo.map((step, i) => (
            <li key={step.name} className="flex gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="grid h-9 w-9 flex-shrink-0 place-items-center rounded-full bg-signal text-ink font-bold">
                {i + 1}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-lg"><SiteText source={step.name}/></h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground"><SiteText source={step.text}/></p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Use cases */}
      {seo.useCases.length > 0 && <section aria-labelledby="usecases-heading">
        <h2 id="usecases-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source={"Who uses "+tool.name}/>
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {seo.useCases.map((u) => (
            <div key={u.title} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
              <h3 className="font-display text-lg"><SiteText source={u.title}/></h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground"><SiteText source={u.body}/></p>
            </div>
          ))}
        </div>
      </section>}

      {/* Tips */}
      {seo.tips.length > 0 && <section aria-labelledby="tips-heading">
        <h2 id="tips-heading" className="font-display text-3xl tracking-tight">
          <SiteText source="Pro tips"/>
        </h2>
        <ul className="mt-6 space-y-3">
          {seo.tips.map((t) => (
            <li key={t} className="flex items-start gap-2.5 rounded-xl bg-signal-soft/30 p-4 text-sm">
              <Zap className="mt-0.5 h-4 w-4 flex-shrink-0 text-signal" />
              <span><SiteText source={t}/></span>
            </li>
          ))}
        </ul>
      </section>}

      {/* Common problems */}
      {seo.problems.length > 0 && <section aria-labelledby="problems-heading">
        <h2 id="problems-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source="Common problems and fixes"/>
        </h2>
        <div className="mt-6 space-y-3">
          {seo.problems.map((p) => (
            <details key={p.problem} className="group rounded-2xl border border-border bg-card p-4 sm:p-5 open:shadow-sm">
              <summary className="cursor-pointer list-none font-medium">
                <span className="mr-2 text-signal">▸</span>
                <SiteText source={p.problem}/>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><SiteText source={p.solution}/></p>
            </details>
          ))}
        </div>
      </section>}

      {/* FAQs */}
      <section aria-labelledby="faq-heading">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 sm:h-6 sm:w-6 text-signal" />
          <h2 id="faq-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
            <SiteText source="Frequently asked questions"/>
          </h2>
        </div>
        <div className="mt-6 divide-y divide-border rounded-2xl border border-border bg-card">
          {seo.faqs.map((f) => (
            <details key={f.q} className="group p-4 sm:p-5 open:bg-muted/20">
              <summary className="cursor-pointer list-none font-medium leading-snug">
                <span className="mr-2 text-signal">▸</span>
                <SiteText source={f.q}/>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground"><SiteText source={f.a}/></p>
            </details>
          ))}
        </div>
      </section>

      {/* Related tools */}
      <section aria-labelledby="related-heading">
        <h2 id="related-heading" className="font-display text-2xl tracking-tight sm:text-3xl">
          <SiteText source="Related PDF tools"/>
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((r) => (
            <Link
              key={r.slug}
              to="/$slug"
              params={{ slug: r.seoSlug }}
              className="group rounded-2xl border border-border bg-card p-4 sm:p-5 transition hover:-translate-y-0.5 hover:border-signal hover:shadow-md"
            >
              <div className={`inline-grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br ${r.accentClass}`}>
                <r.icon className="h-4 w-4 text-ink" />
              </div>
              <div className="mt-3 font-medium"><SiteText source={r.name}/></div>
              <p className="mt-1 text-xs text-muted-foreground"><SiteText source={r.tagline}/></p>
              <div className="mt-3 inline-flex items-center text-xs font-medium text-signal">
                Open <ArrowRight className="ml-1 h-3 w-3" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular tools strip */}
      <section aria-labelledby="popular-heading">
        <h2 id="popular-heading" className="font-display text-xl tracking-tight sm:text-2xl">
          <SiteText source="Popular on Lazy PDF"/>
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {popular.map((p) => (
            <Link
              key={p.slug}
              to="/$slug"
              params={{ slug: p.seoSlug }}
              className="rounded-full border border-border bg-card px-3.5 py-1.5 text-sm hover:border-signal hover:text-signal"
            >
              <SiteText source={p.name}/>
            </Link>
          ))}
        </div>
      </section>

      {/* Conclusion + CTA */}
      <section className="rounded-3xl border border-border bg-gradient-to-br from-signal-soft/40 to-transparent p-6 text-center sm:p-8">
        <h2 className="font-display text-2xl tracking-tight sm:text-3xl"><SiteText source={tool.name}/></h2>
        {seo.conclusion && <p className="mx-auto mt-3 max-w-2xl text-muted-foreground"><SiteText source={seo.conclusion}/></p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a href="#top" className="inline-flex items-center rounded-full bg-signal px-5 py-2.5 text-sm font-medium text-ink hover:opacity-90">
            <SiteText source={"Start using "+tool.name}/>
          </a>
          <Link to="/tools" className="inline-flex items-center rounded-full border border-border bg-card px-5 py-2.5 text-sm hover:border-signal">
            <SiteText source="Browse all tools"/>
          </Link>
        </div>
      </section>
    </div>
  );
}

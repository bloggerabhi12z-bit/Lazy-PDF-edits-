import { SiteText } from "@/lib/site-copy";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { PRIVACY_SETTINGS_EVENT } from "@/lib/privacy-consent";

const groups = [
  { title: "Organize & optimize", links: [
    { label: "Merge PDF", href: "/merge-pdf" },
    { label: "Split PDF", href: "/split-pdf" },
    { label: "Compress PDF", href: "/compress-pdf" },
    { label: "Extract pages", href: "/extract-pdf-pages" },
    { label: "Rotate PDF", href: "/rotate-pdf" },
    { label: "Repair PDF", href: "/repair-pdf" },
    { label: "Flatten PDF", href: "/flatten-pdf" },
  ] },
  { title: "Edit & secure", links: [
    { label: "Edit PDF", href: "/edit-pdf" },
    { label: "Sign PDF", href: "/sign-pdf" },
    { label: "Add watermark", href: "/add-watermark-to-pdf" },
    { label: "Page numbers", href: "/add-page-numbers-to-pdf" },
    { label: "Protect PDF", href: "/protect-pdf" },
    { label: "Unlock PDF", href: "/unlock-pdf" },
  ] },
  { title: "Convert to PDF", links: [
    { label: "Word to PDF", href: "/word-to-pdf" },
    { label: "Excel to PDF", href: "/excel-to-pdf" },
    { label: "JPG to PDF", href: "/jpg-to-pdf" },
    { label: "PNG to PDF", href: "/png-to-pdf" },
    { label: "HTML to PDF", href: "/html-to-pdf" },
  ] },
  { title: "Convert from PDF", links: [
    { label: "PDF to Word", href: "/pdf-to-word" },
    { label: "PDF to JPG", href: "/pdf-to-jpg" },
    { label: "PDF to Excel", href: "/pdf-to-excel" },
  ] },
  { title: "Company", links: [
    { label: "About us", href: "/about" },
    { label: "Contact us", href: "/contact" },
    { label: "Blog", href: "/blog" },
    { label: "Press", href: "/press" },
  ] },
  { title: "Legal & privacy", links: [
    { label: "Privacy policy", href: "/privacy-policy" },
    { label: "Terms", href: "/terms-and-conditions" },
    { label: "Cookies", href: "/cookies" },
    { label: "Security", href: "/security" },
  ] },
];

const linkClass = "inline-flex min-h-11 items-center rounded-sm text-sm leading-snug text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-7";

export function Footer() {
  return (
    <footer className="mt-12 border-t border-border bg-secondary/35 sm:mt-16">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-border pb-6">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" aria-label="Lazy PDF home">
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-signal/25 bg-signal-soft p-0.5 dark:border-white/20 dark:bg-white">
                <img src="/lazy-pdf-favicon.svg" alt="" width={40} height={40} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </span>
              <span className="font-display text-2xl font-semibold tracking-tight text-foreground">Lazy <span className="text-signal">PDF</span></span>
            </Link>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground"><SiteText source={"Free online PDF tools. Most files are processed on your device."}/></p>
          </div>
          <Link to="/tools" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:border-signal hover:text-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Browse all tools <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>

        <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-5 gap-y-6 py-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-7 lg:grid-cols-6 lg:gap-x-4">
          {groups.map(group => (
            <section key={group.title} className="min-w-0">
              <h2 className="font-sans text-sm font-semibold tracking-normal text-foreground"><SiteText source={group.title}/></h2>
              <ul className="mt-2 space-y-0.5">
                {group.links.map(link => (
                  <li key={link.href}><a href={link.href} className={linkClass}><SiteText source={link.label}/></a></li>
                ))}
                {group.title === "Legal & privacy" && (
                  <li><button type="button" className={linkClass + " text-left"} onClick={() => window.dispatchEvent(new Event(PRIVACY_SETTINGS_EVENT))}><SiteText source={"Privacy choices"}/></button></li>
                )}
              </ul>
            </section>
          ))}
        </nav>

        <div className="flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Lazy PDF. All rights reserved.</span>
          <span><SiteText source={"Simple tools, done right."}/></span>
        </div>
      </div>
    </footer>
  );
}

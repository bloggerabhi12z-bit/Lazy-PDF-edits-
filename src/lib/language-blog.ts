import type { BlogPost } from "./blog-data";
import { LANGUAGE_CATALOG, LOCALIZED_TOOL_SLUGS, getPublishedLanguage } from "./languages";
import { GUIDE_COPY } from "./language-guide-copy";

const DATE = "2026-11-29";
export const LANGUAGE_ANNOUNCEMENT_SLUG = "lazypdf-60-plus-languages";
export const LANGUAGE_GUIDE_PREFIX = "lazy-pdf-guide-";
const published = LANGUAGE_CATALOG.filter(l => getPublishedLanguage(l.code));
const pending = LANGUAGE_CATALOG.filter(l => !getPublishedLanguage(l.code));
const guideLink = (code: string) => "/blog/" + LANGUAGE_GUIDE_PREFIX + code;
const listLanguages = (items: typeof LANGUAGE_CATALOG) => items.map(l => "- [" + l.name + " — " + l.native + "](" + guideLink(l.code) + ")").join("\n");

export const LANGUAGE_ANNOUNCEMENT: BlogPost = {
  slug: LANGUAGE_ANNOUNCEMENT_SLUG,
  title: "LazyPDF in 60+ Language Options: Free Online PDF Tools for Everyone",
  excerpt: "Explore LazyPDF's 64 available language options, including English, Marathi, Hindi, Spanish and Filipino, plus guides and nine planned Indian-language translations.",
  category: "languages",
  tags: ["LazyPDF", "multilingual PDF tools", "free PDF tools", "Indian languages"],
  authorSlug: "lazy-pdf-team",
  publishedAt: DATE,
  updatedAt: "2026-12-01",
  language: "en",
  content: [
    "A PDF tool is more useful when you can understand its buttons. LazyPDF is a free online toolkit for converting, organizing and reducing the size of everyday documents. Our language catalog contains " + LANGUAGE_CATALOG.length + " entries, including all 22 constitutionally scheduled Indian languages. " + published.length + " language options (including English and two Chinese script variants) have translated directories and key workflow controls. Nine have provisional core labels and are not yet complete language versions.",
    "## What is translated today?",
    "Select the globe in the website header, search for a language by its English or native name, and choose it. The selection is saved in your browser. The eight priority tool names and key buttons are translated for the available languages; advanced settings, errors, navigation and detailed help may still appear in English. Arabic, Urdu, Persian and Hebrew have right-to-left directory layouts. A language choice does not translate the contents of your documents.",
    "## Eight useful PDF tools",
    "- [JPG to PDF](/jpg-to-pdf): combine photos or scans into a PDF, with one page per image.\n- [PDF to Word](/pdf-to-word): choose editable text paragraphs or a visual DOCX using page images. Exact layout reconstruction is not supported.\n- [PDF to JPG](/pdf-to-jpg): render every PDF page as a JPEG in a ZIP archive.\n- [Merge PDF](/merge-pdf): combine PDFs in your chosen order.\n- [Word to PDF](/word-to-pdf): convert a DOCX up to 4 MB using our conversion service.\n- [Excel to PDF](/excel-to-pdf): convert an XLS or XLSX workbook up to 4 MB, with print layout options.\n- [Compress PDF](/compress-pdf): reduce file size while balancing readability and features; arbitrary size targets are not guaranteed.\n- [Split PDF](/split-pdf): extract an inclusive page range into a separate document.",
    "Most tools process files inside the browser. Word, Excel and PowerPoint to PDF send selected files to a conversion service. Keep the source file and check all pages, fonts, images and any required links or forms before submitting or sharing a result. Format conversion can change document appearance and interactive features.",
    "## Available Indian language options (" + published.filter(l=>l.group==="in").length + ")",
    listLanguages(published.filter(l=>l.group==="in")),
    "## Available international language options (" + published.filter(l=>l.group==="global").length + ")",
    listLanguages(published.filter(l=>l.group==="global")),
    "## Planned Indian language options (" + pending.length + ")",
    "These languages are in our catalog with provisional core labels. Complete tool translation is still planned. The linked guides are provisional translations awaiting fluent-speaker review. The existing English tools remain usable.",
    listLanguages(pending),
    "## How to choose the right tool",
    "For an application that limits file size, begin with compression that retains searchable text; check whether the output meets the limit without blurring important information. For a report split across several PDFs, merge the files in reading order. If an application needs only one or two pages of a longer document, split the PDF rather than sharing unnecessary information. For spreadsheet reports, start with fit-to-width or the original workbook print settings and inspect the preview.",
    "## Start using LazyPDF",
    "Open the [free PDF toolkit](/tools), choose your tool and check the result before downloading. You can read the individual guides above in your preferred language. No account is required for the priority tools."
  ].join("\n\n"),
};

export const LANGUAGE_GUIDES: BlogPost[] = LANGUAGE_CATALOG.map(language => {
  const copy = GUIDE_COPY[language.code];
  if (!copy) throw new Error("Missing guide copy for " + language.code);
  const [title, intro, workflow, limits] = copy;
  const available = !!getPublishedLanguage(language.code);
  const names = language.tools ?? getPublishedLanguage("en")!.tools!;
  const tools = LOCALIZED_TOOL_SLUGS.map((slug, i) => "- [" + names[i] + "](/" + slug + ")").join("\n");
  const directory = language.code === "en" ? "/" : "/" + language.code;
  const links = available ? "[" + language.native + " — LazyPDF](" + directory + ") · [All language guides](/blog/" + LANGUAGE_ANNOUNCEMENT_SLUG + ")" : "[English PDF tools](/tools) · [All language guides](/blog/" + LANGUAGE_ANNOUNCEMENT_SLUG + ")";
  return {
    slug: LANGUAGE_GUIDE_PREFIX + language.code,
    title, excerpt: intro, category: "languages", tags: ["LazyPDF", language.native, "PDF"],
    authorSlug: "lazy-pdf-team", publishedAt: DATE, ...(available ? { updatedAt: "2026-12-01" } : {}), language: language.code, translationGroup: "lazy-pdf-intro",
    noindex: !available,
    content: [
      intro, workflow, tools, limits,
      ...(!available ? ["**Translation draft — review required.** This language is planned for complete localization; only provisional core labels are available. Use the English tools for now. Most tools process files in the browser; Word, Excel and PowerPoint to PDF send files up to 4 MB to the conversion service. PDF to Word offers editable text export or visual page images; neither guarantees exact layout reconstruction. Keep your source and review all output pages."] : []),
      links
    ].join("\n\n")
  };
});

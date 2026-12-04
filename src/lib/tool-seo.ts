import type { ToolMeta } from "./tools-registry";

export interface HowToStep {
  name: string;
  text: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ToolSeo {
  h1: string;
  metaTitle: string;
  metaDescription: string;
  intro: string; // 2-3 paragraphs
  benefits: { title: string; body: string }[];
  features: string[];
  howTo: HowToStep[];
  useCases: { title: string; body: string }[];
  tips: string[];
  problems: { problem: string; solution: string }[];
  faqs: FaqItem[];
  conclusion: string;
}

const P = "Lazy PDF";

/**
 * Build SEO content for a tool. Each tool gets templated but distinct copy,
 * with per-slug overrides for the highest-value tools.
 */
export function getToolSeo(tool: ToolMeta): ToolSeo {
  const base = defaultSeo(tool);
  const override = OVERRIDES[tool.slug];
  const seo = override ? { ...base, ...override(base, tool) } : base;
  const special: Record<string, { intro: string; faq: FaqItem; features: string[] }> = {
    "edit": { intro: "Add and format text, images, visual signatures, shapes, highlights and drawings on PDF pages. Move and resize added objects, manage pages and export an edited copy. Existing embedded PDF text is not directly rewritten.", faq: { q: "Can I edit existing text in a PDF?", a: "Lazy PDF adds editable annotations to your document. It does not directly rewrite existing PDF text." }, features: ["Add text and images", "Move and resize added objects", "Draw, highlight and add visual signatures", "Reorder and rotate pages", "Undo and redo"] },
    "excel-to-pdf": { intro: "Convert XLS and XLSX workbooks up to 4 MB using server-assisted spreadsheet rendering. Choose fit-to-width, fit-to-page or workbook print settings, with adjustable paper and orientation. Review the output for layout differences.", faq: { q: "Are files uploaded?", a: "Yes. The selected workbook is sent to the conversion service, which uses temporary files and attempts cleanup." }, features: ["Spreadsheet layout rendering", "XLS and XLSX input", "Fit-to-width, print settings or single-page sheet layout"] },
    "word-to-pdf": { intro: "Convert DOCX files up to 4 MB with server-assisted processing. Your file is transmitted to the conversion service. Review the resulting layout and fonts.", faq: { q: "Are files uploaded?", a: "Yes. DOCX conversion sends the file to our conversion service. The worker uses temporary files and attempts cleanup." }, features: ["DOCX input up to 4 MB", "Server-assisted conversion", "PDF output"] },
    "pdf-to-word": { intro: "Choose editable text and inferred tables or a visual Word document containing page images. Exact layout is not guaranteed.", faq: { q: "Can I edit the text?", a: "Yes in editable mode for selectable PDF text. Visual mode contains page images instead." }, features: ["Editable text and inferred tables", "Visual DOCX", "Local processing"] },
    "pdf-to-excel": { intro: "Infer spreadsheet rows and columns from selectable PDF text. Review the preview and export one worksheet per PDF page. Scanned pages need OCR first; complex or merged cells may require correction.", faq:{q:"Are formulas restored?",a:"No. The PDF contains displayed values, not original spreadsheet formulas."},features:["Inferred rows and columns","Worksheet per page","Local processing"] },
    "extract-images": { intro:"Extract supported embedded raster images rather than rendering entire pages. Images are decoded to PNG at available pixel dimensions. Vector art, masks and unsupported image operations may be omitted.",faq:{q:"Are original JPEG bytes retained?",a:"No. Images are decoded to PNG; color profiles and compression metadata may differ."},features:["Embedded raster images","PNG ZIP","Individual image previews"] },
    "ocr": {intro:"Recognize scanned PDF text with English and supported Indian language models in your browser. Export plain text or an image-based searchable PDF. Recognition can contain mistakes and interactive PDF features are not retained.",faq:{q:"Is the original PDF structure preserved?",a:"No. Searchable output recreates the visible page with an OCR text layer. Check recognition and layout."},features:["Multilingual OCR","Searchable PDF","Local document processing"]},
    "html-to-pdf":{intro:"Preview HTML in an isolated document, then use browser printing for selectable-text PDF or download a rasterized image PDF. External resources and active content are blocked.",faq:{q:"Does every style render identically?",a:"No. Browser print settings and supported CSS determine layout."},features:["HTML upload or paste","Sandboxed preview","Browser print and image PDF"]},
    "epub-to-pdf":{intro:"Read EPUB chapter order from its package spine and resolve supported embedded images, fonts and styles. Preview, print or download an image PDF. Encrypted and complex fixed-layout books are unsupported.",faq:{q:"Will the book look identical?",a:"Not necessarily. EPUB is reflowable and formatting depends on resources and the output page layout."},features:["EPUB reading order","Embedded resource handling","Printable preview"]},
    "powerpoint-to-pdf": { intro: "Convert PPTX presentations up to 4 MB using server-assisted LibreOffice Impress rendering. Fonts and complex slide effects can differ.", faq: { q: "Are presentations uploaded?", a: "Yes. The PPTX is sent to our conversion service when you start conversion. Review layout and fonts." }, features: ["PPTX slide rendering", "Server-assisted conversion", "PDF preview"] }
  };
  const priority = prioritySeo(tool, seo);
  if (priority) return priority;
  const info = special[tool.slug];
  if (!info) return seo;
  return { ...seo, h1: tool.name, metaTitle: `${tool.name} Online Free | Lazy PDF`, metaDescription: tool.slug === "edit" ? "Edit PDF online: add text, images, signatures, highlights and drawings, reorder pages and download your edited copy. No account required." : info.intro, intro: info.intro, benefits: [{ title: "Clear output", body: info.intro }], features: info.features, howTo: [{ name: "Select a supported file", text: info.intro }, { name: "Process", text: "Choose the available settings and start processing." }, { name: "Review output", text: "Check the result before using or sharing it." }], useCases: [], tips: ["Keep your original document and review the exported result."], problems: [{ problem: "Processing failed", solution: "Check the file type, size and whether the original opens correctly." }], faqs: [info.faq], conclusion: info.intro };
}

function defaultSeo(tool: ToolMeta): ToolSeo {
  const kw = tool.keywords[0] ?? tool.name.toLowerCase();
  const primary = tool.name;

  return {
    h1: `${primary} Online`,
    metaTitle: `${primary} Online Free | ${P}`,
    metaDescription: `${tool.description} Use ${primary} online for free without an account.`,

    intro:
      `Need to ${lower(primary)} without installing software or uploading sensitive files to a stranger's server? ${P} is a free, in-browser ${primary.toLowerCase()} tool built for speed and privacy. This tool processes selected files locally. Editor drafts may be saved in browser storage.\n\n` +
      `Unlike traditional desktop apps, ${P} runs instantly in your browser and works on any operating system — Windows, macOS, Linux, ChromeOS, iPad, and even most phones. Whether you're preparing a contract, cleaning up a scanned report, or just trying to ${lower(kw)} for a quick share, this tool gives you a polished, professional result in seconds.`,

    benefits: [
      { title: "100% private", body: `Your PDFs never leave your device. ${P} uses WebAssembly and modern browser APIs to run every operation locally, so confidential contracts, medical records, and financial statements stay yours.` },
      { title: "No installation", body: `Skip the 400 MB desktop suite. Open ${P} in any modern browser and start working in seconds — nothing to download, nothing to update, nothing to license.` },
      { title: "Free forever", body: `No sign-up or watermarks; file and device limits apply. ${P} is free for personal and professional use.` },
      { title: "Works on any device", body: `Chrome, Safari, Firefox, Edge on desktop, laptop, tablet, or phone — the same clean interface, the same fast results.` },
      { title: "Blazing fast", body: `Because processing happens on your device, there's no upload wait, no download wait, and no server queue. Processing time depends on document complexity and device speed.` },
      { title: "No sign-up required", body: `No accounts, no email captures, no “verify your identity” hoops. Just open the tool and go.` },
    ],

    features: [
      tool.description,
      `Browser-based processing`,
      `No mandatory account`,
    ],

    howTo: [
      { name: `Open the ${primary} tool`, text: `Head to ${P} and click ${primary}. The tool loads instantly in your browser — nothing to install.` },
      { name: "Upload your PDF", text: `Drag your PDF into the upload zone, or click to browse. Files stay on your device — nothing is uploaded to a server.` },
      { name: `Configure your ${primary.toLowerCase()} settings`, text: `Choose the available options for this tool. Preview the result where supported.` },
      { name: "Apply changes", text: `Start processing using the tool's action button. Processing time depends on your device and document.` },
      { name: "Preview the result", text: `Review the final PDF right inside the browser. If something looks off, tweak your settings and re-run — no re-upload needed.` },
      { name: "Download your file", text: `Click Download to save the finished PDF. That's it — no forms, no emails, no waiting.` },
    ],

    useCases: [
      { title: "Business and legal", body: `Prepare contracts, NDAs, and proposals for clients without exposing them to a third-party server.` },
      { title: "Students and educators", body: `Assemble study packs, hand in assignments, or share lecture notes in a single tidy file.` },
      { title: "Freelancers and consultants", body: `Send invoices, portfolios, and reports that look professional across every device.` },
      { title: "Healthcare and finance", body: `Handle sensitive records under strict privacy requirements — files never leave the device.` },
      { title: "Everyday personal use", body: `Combine tickets, receipts, warranties, and scanned documents into organized PDFs.` },
    ],

    tips: [
      `For the smallest possible file, run ${primary} on the source PDF before adding images or watermarks.`,
      `If a PDF is password-protected and you are authorized to modify it, use the correct password before processing.`,
      `Rotating scanned pages before OCR dramatically improves recognition accuracy.`,
      `Use keyboard shortcuts (Ctrl/⌘+Z, Ctrl/⌘+A) for faster editing on long documents.`,
      `Preview every change before downloading — it's free and instant, so iterate freely.`,
    ],

    problems: [
      { problem: "The PDF won't load.", solution: `Confirm the file has a .pdf extension and isn't corrupted. If it opens in another viewer, try re-saving it and dropping the fresh copy here.` },
      { problem: "The tool says the PDF is password-protected.", solution: `Encrypted PDFs need the password before they can be edited. Use our free Unlock PDF tool, then bring the unlocked copy back.` },
      { problem: "My browser feels slow with a huge file.", solution: `Very large PDFs (hundreds of MB) can hit browser memory limits. Split the file first, run the operation on each part, then merge the results.` },
      { problem: "Fonts look different after export.", solution: `Some PDFs reference fonts that aren't embedded. Ask the original author to embed fonts, or convert to images before exporting.` },
    ],

    faqs: buildFaqs(tool),

    conclusion:
      `${P}'s ${primary} tool gives you a fast, private, and free way to ${lower(kw)} without giving up control of your files. Everything happens in your browser — no accounts, no uploads, no watermarks. Try it now, then explore the rest of our PDF toolkit for merging, splitting, converting, and securing documents.`,
  };
}

function buildFaqs(tool: ToolMeta): FaqItem[] {
  const name = tool.name;
  const nameLower = name.toLowerCase();

  const generic: FaqItem[] = [
    { q: `Is ${P}'s ${name} tool free?`, a: `Yes. Available tools are free without a mandatory account; file and device limits apply.` },
    { q: `Do I need to create an account?`, a: `No. ${name} works instantly — no email, no password, no account setup.` },
    { q: `Are my files uploaded to a server?`, a: `No. ${P} runs entirely in your browser using WebAssembly and JavaScript. Your PDFs never leave your device.` },
    { q: `Is ${name} safe for confidential documents?`, a: `Yes. Because nothing is uploaded, ${name} is safe for contracts, medical records, and other sensitive files.` },
    { q: `Which browsers are supported?`, a: `${name} works on the latest Chrome, Edge, Firefox, Safari, Brave, Opera, and other Chromium-based browsers on desktop and mobile.` },
    { q: `Does ${name} work on mobile?`, a: `Yes. The interface adapts to phones and tablets. Very large PDFs may be slower on older mobile devices due to memory limits.` },
    { q: `Is there a file size limit?`, a: `Most local file pickers accept up to 200 MB per file; individual tools may have lower limits. Large or complex files also depend on available device memory.` },
    { q: `Will ${name} change my PDF's quality?`, a: `Output depends on the operation and file format. Some conversions render pages as images or extract text instead of preserving the full layout. Review the result before sharing.` },
    { q: `Does ${name} work offline?`, a: `Processing is local, but some browser libraries and other assets load on demand and may require an internet connection.` },
    { q: `Can I ${nameLower} multiple PDFs at once?`, a: `Yes — batch several files through the tool one after another, or use our Merge tool to combine outputs into a single PDF.` },
    { q: `Does ${P} store or log my files?`, a: `Local processing does not upload your document. Editor drafts may remain in local browser storage.` },
    { q: `Can I use ${name} for commercial work?`, a: `Yes. The tool is free for personal and commercial use, including client-facing agencies and enterprise teams.` },
    { q: `What happens to my PDF when I close the tab?`, a: `Local processing does not upload document bytes. The editor may keep a draft in browser storage, and files you download remain on your device.` },
    { q: `Do you add a watermark to the output?`, a: `We do not add Lazy PDF branding to exports. A watermark is added only when you choose a watermark operation.` },
    { q: `How is this different from Adobe Acrobat?`, a: `Adobe Acrobat is a paid desktop suite. ${P} is free, browser-based, and focused on the specific PDF tasks people actually need — with the same privacy guarantee you'd expect from a local app.` },
  ];

  return generic;
}

function lower(s: string) {
  return s.toLowerCase();
}

/* ---------- Per-tool overrides for the highest-value tools ---------- */

type OverrideFn = (base: ToolSeo, tool: ToolMeta) => Partial<ToolSeo>;

const OVERRIDES: Record<string, OverrideFn> = {
  repair: () => ({
    h1: "Repair PDF Online – Fix Minor PDF Errors",
    metaTitle: "PDF Repair Online Free – Fix Damaged PDFs | LazyPDF",
    metaDescription: "Try to repair a PDF with minor structural errors locally in your browser. Save a new copy and check every page. Recovery is not guaranteed.",
    intro: "Repair PDF attempts to parse and re-save a readable document with minor structural issues. Use it on a copy if a PDF opens inconsistently or contains recoverable formatting errors. It cannot recover missing file data or guarantee repair of severely damaged files.",
    benefits: [{ title: "Local processing", body: "The selected document is processed in your browser." }, { title: "Separate output", body: "Keep the original and check the repaired copy." }],
    features: ["Attempt structural repair", "Local PDF processing", "Download a separate copy"],
    howTo: [{ name: "Choose a PDF", text: "Select a copy of the problematic document." }, { name: "Attempt repair", text: "Run the repair tool to parse and re-save the PDF." }, { name: "Verify the result", text: "Open the result and check all pages, forms and links." }],
    useCases: [{ title: "PDF reading errors", body: "Try a fresh copy from the source first, then attempt repair if the file can be parsed." }],
    tips: ["Never overwrite the only original.", "Compare the repaired copy against any available backup."],
    problems: [{ problem: "The PDF cannot be parsed", solution: "Obtain a fresh copy from the sender or restore a backup. Missing bytes cannot be reconstructed by this tool." }],
    faqs: [{ q: "Can every corrupted PDF be repaired?", a: "No. The tool attempts to fix minor structural issues in files it can parse; severe damage and missing data may be unrecoverable." }],
    conclusion: "Attempt a repair on a copy, then inspect the output before relying on it.",
  }),
  "pdf-to-png": () => ({
    h1: "PDF to PNG Converter Online Free",
    metaTitle: "PDF to PNG Online Free – Convert PDF Pages | LazyPDF",
    metaDescription: "Convert selected PDF pages to PNG images locally. Preview the result and download individual images or a ZIP, without uploading your document.",
    intro: "Render PDF pages as PNG images in your browser. PNG uses lossless pixel encoding, which is useful for diagrams, screenshots and text-heavy page images. Rendering still depends on resolution; the output is not an editable vector file.",
    benefits: [{ title: "Private conversion", body: "The selected document stays on your device." }, { title: "Lossless image encoding", body: "PNG avoids JPEG compression artifacts, though rendering resolution limits detail." }],
    features: ["Select PDF pages", "Image previews", "PNG or ZIP downloads"],
    howTo: [{ name: "Choose a PDF", text: "Select the document you want to convert." }, { name: "Choose pages", text: "Select the pages and available image settings." }, { name: "Convert and download", text: "Review the PNG images before saving them." }],
    useCases: [{ title: "Diagrams and page images", body: "Use PNG for documents where sharp rendered text and lines matter." }],
    tips: ["Keep the original PDF for searchable text and vector content.", "Use JPG when smaller image files matter more than lossless encoding."],
    problems: [{ problem: "The PNG looks blurry", solution: "Choose a higher resolution if available, within your device's canvas and memory limits." }],
    faqs: [{ q: "Does converting PDF to PNG preserve editable vectors?", a: "No. PNG is a raster image format. It preserves rendered pixels without lossy image compression." }, { q: "Can I convert selected pages?", a: "Yes. Select the pages you need, preview them and download the images." }],
    conclusion: "Convert the pages you need and retain the original PDF for editing and searching.",
  }),
  unlock: () => ({
    h1: "Unlock PDF – Free PDF Password Remover",
    metaTitle: "PDF Password Remover – Unlock PDF Online | LazyPDF",
    metaDescription: "Remove a known PDF password locally in your browser. Open a document you are authorized to unlock and save an unencrypted copy. No account required.",
  }),
  rotate: () => ({
    h1: "Rotate PDF Online Free",
    metaTitle: "Rotate PDF Online Free – Save Rotation | LazyPDF",
    metaDescription: "Rotate PDF pages by 90°, 180° or 270° online for free. Fix sideways or upside-down documents and save a corrected PDF without uploading your file.",
    intro: "Fix sideways scans and upside-down PDF documents by rotating selected pages or the entire document 90°, 180° or 270°. Lazy PDF processes the document in your browser without uploading it. Download a corrected copy and check its orientation before sharing or printing.",
    benefits: [{ title: "Private processing", body: "Your document is processed locally in your browser." }, { title: "Permanent rotation", body: "Save a corrected PDF rather than temporarily rotating the view in a reader." }],
    features: ["90°, 180° and 270° rotation", "Selected-page or whole-document rotation", "Page thumbnails and undo/redo", "Browser-based processing", "Download a corrected PDF"],
    howTo: [{ name: "Select a PDF", text: "Open the document you want to rotate." }, { name: "Choose rotation", text: "Select one or more pages, choose the angle and review the thumbnails before applying rotation." }, { name: "Download", text: "Save the rotated PDF and check the pages." }],
    useCases: [{ title: "Correct sideways scans", body: "Turn scanned documents upright before sending or printing them." }],
    tips: ["Keep your original PDF.", "Check the result in a PDF reader before sharing."],
    problems: [{ problem: "PDF is password protected", solution: "Unlock the document with its known password before rotating it." }],
    faqs: [{ q: "How can I rotate a PDF online for free?", a: "Select your PDF, choose the rotation angle and download the corrected document." }, { q: "Does rotating a PDF permanently save the orientation?", a: "The downloaded copy saves the rotation, unlike rotating the view in a PDF reader." }, { q: "Can I rotate a PDF without uploading it?", a: "Yes. This tool processes the selected PDF locally in your browser." }],
    conclusion: "Correct the orientation of your PDF and download a new copy without sending the document to a server.",
  }),
  flatten: () => ({
    h1: "Flatten PDF Online Free",
    metaTitle: "Flatten PDF Online Free – Forms and Pages | LazyPDF",
    metaDescription: "Flatten PDF forms or create a visual copy of entire PDF pages. Free, local processing with two flattening modes and no account required.",
    intro: "Flatten a completed PDF form to convert interactive field values into regular page content, or choose Flatten entire PDF to create an image-based copy of visible pages. Both modes run locally in your browser. Form flattening preserves searchable page text; image-based flattening removes searchable text, links, interactive fields and digital signatures. Neither mode is encryption or secure redaction.",
    benefits: [{ title: "Preserve filled values", body: "Convert supported interactive form fields into page content." }, { title: "Flatten regular PDFs", body: "Render visible pages into an image-based copy when there are no interactive fields." }, { title: "Private processing", body: "The selected PDF is processed locally." }],
    features: ["Flatten supported PDF form fields", "Image-based full-page flattening", "Browser-based processing", "Download a separate PDF copy"],
    howTo: [{ name: "Select your PDF", text: "Open a regular PDF or a completed form saved with its intended values." }, { name: "Choose a flattening method", text: "Use form fields to retain searchable text, or Flatten entire PDF for an image-based copy of visible pages." }, { name: "Download and review", text: "Verify every page, filled value and annotation you need in the new copy." }],
    useCases: [{ title: "Share completed forms", body: "Create a copy with form fields that cannot be edited as interactive fields." }, { title: "Share a visual copy", body: "Create image-based pages when interactive features are not needed. Check that all intended annotations render." }],
    tips: ["Keep the original editable PDF.", "Image-based flattening may increase file size and removes selectable text.", "Check the exported file before submitting it."],
    problems: [{ problem: "No interactive form fields found", solution: "Choose Flatten entire PDF if an image-based copy is acceptable." }, { problem: "An annotation is missing", solution: "Some annotations may not render or flatten as expected. Review the output and retain the original." }],
    faqs: [{ q: "What does flattening a PDF mean?", a: "Form flattening converts supported interactive fields into page content. Full-page flattening recreates visible pages as images." }, { q: "Can I flatten a regular PDF without form fields?", a: "Yes. Choose Flatten entire PDF to create an image-based copy. Searchable text and interactive features will be lost." }, { q: "Can I edit a flattened PDF?", a: "Flattened fields are no longer interactive, but PDF editing software may still modify page content." }, { q: "Is flattening the same as password protection?", a: "No. Flattening does not encrypt the document or prevent all editing." }],
    conclusion: "Choose the flattening method that fits your document, review the exported copy and retain the original.",
  }),
  merge: (base) => ({
    h1: "Merge PDF Files Online — Free PDF Merger",
    metaTitle: "Merge PDF Online Free — Combine PDFs In-Browser | Lazy PDF",
    metaDescription:
      "Merge PDF files online for free. Combine multiple PDFs into one document in seconds — no upload, no watermark, no sign-up required.",
    intro:
      `Merging PDFs used to mean expensive desktop software or handing your documents to a random online converter. ${P}'s free PDF merger does neither. Drop as many PDFs as you want, drag them into the order you need, and export a single combined file — all in your browser, in seconds.\n\n` +
      `Because every operation happens locally, sensitive contracts, medical records, and financial statements stay on your device. No account. No upload. No trace. Just a clean, fast way to combine PDF files that works on any modern browser.`,
    faqs: [
      { q: "How do I merge PDF files for free?", a: `Open ${P}'s Merge PDF tool, drop your PDFs into the upload zone, drag them into the desired order, and click Merge. The combined PDF downloads instantly.` },
      { q: "Is there a limit to how many PDFs I can merge?", a: "No hard limit. You're only bounded by your device's memory — most laptops handle 50+ PDFs comfortably." },
      { q: "Can I merge password-protected PDFs?", a: "Encrypted PDFs need to be unlocked first. Use our Unlock PDF tool with the correct password, then merge the unlocked copies." },
      { q: "Will merging reduce PDF quality?", a: "No. Merging is a lossless operation — the pages, fonts, images, and metadata of each source PDF are preserved exactly." },
      { q: "Can I rearrange pages while merging?", a: "Yes. Drag files (and individual pages) into any order before clicking Merge. Preview updates live." },
      { q: "Does the merged PDF include bookmarks?", a: "Yes. Bookmarks and outlines from source PDFs are preserved in the merged document where possible." },
      ...base.faqs.slice(0, 10),
    ],
  }),
  compress: (base) => ({
    h1: "Compress PDF Online — Reduce PDF Size in KB or MB",
    metaTitle: "Compress PDF to 100KB, 200KB, 500KB or 1MB | LazyPDF",
    metaDescription: "Compress PDF online free to 50 KB, 100 KB, 200 KB, 500 KB or 1 MB. No file upload. Set a target, check the actual size and download.",
    intro: "Reduce PDF file size for email, applications or storage. Choose a target such as 10 KB, 50 KB, 100 KB or 200 KB, or enter a custom size. The compressor tries to meet your limit without uploading your document. Results depend on document complexity and the compression method.",
    benefits: [
      { title: "Private processing", body: "Compression runs in your browser. No document upload is needed." },
      { title: "Target size", body: "Set a maximum size in KB or MB and check the actual output size." },
      { title: "Control over quality", body: "Image-only output is disabled by default. Enable it explicitly only if losing searchable text and interactive features is acceptable." },
    ],
    features: ["Custom target size in KB or MB", "Adaptive image quality and DPI", "Structural optimization", "Preview before download", "Local processing", "PDFs up to 50 MB"],
    howTo: [
      { name: "Select a PDF", text: "Choose a non-empty PDF up to 50 MB." },
      { name: "Set a target size", text: "Enter the maximum size you need, or leave it blank." },
      { name: "Choose a method", text: "Choose Recommended for automatic compression or High quality to prioritize text and image detail. Leave image-only output disabled if you need searchable text or interactive features." },
      { name: "Compress", text: "The tool tries to reduce the file and reports the achieved size." },
      { name: "Review and download", text: "Check the file size and readability before downloading." },
    ],
    useCases: [
      { title: "Exam and admission forms", body: "Check the upload instructions for your exam, college or scholarship. Select the stated size limit and review every page, including stamps, marks and registration numbers." },
      { title: "Resumes and job applications", body: "Select High quality and keep image-only output disabled so that text can remain searchable for applicant tracking systems. If a resume is still too large, reduce oversized images in the source document before exporting again." },
      { title: "Scanned certificates and receipts", body: "Image-based compression can help reduce a large scan. Check fine print, dates and any QR codes at normal zoom before submitting." },
      { title: "Email and document sharing", body: "Use the actual attachment or upload limit, leaving room for other attachments. Keep an original copy for printing or future editing." },
    ],
    tips: ["Use structural optimization for searchable documents.", "Very small targets can make image-based text unreadable.", "If the target cannot be reached, try a larger limit or split the document if permitted."],
    problems: [{ problem: "The file is still too large.", solution: "Allow image-based compression if suitable, or choose a larger target. Some PDFs cannot reach an arbitrary size while remaining usable." }],
    faqs: [
      { q: "Can I compress a PDF to 10 KB or 50 KB?", a: "Select the size or enter it manually. A very small PDF may require image-based output and can become difficult to read. The compressor reports the actual size and never guarantees an arbitrary target." },
      { q: "How do I reduce a PDF to 100 KB, 200 KB or 500 KB?", a: "Select a PDF up to 50 MB, choose the matching size button and compress. If structural optimization does not fit the limit, allow stronger image-based compression only if losing searchable text and interactive features is acceptable." },
      { q: "How do I compress a PDF to 1 MB?", a: "Choose the 1 MB shortcut or enter 1 and select MB. Check the actual output size before submitting your file." },
      { q: "Why is my compressed PDF still above the target size?", a: "Every PDF has document overhead, and text, images and page count affect the minimum practical size. Choose a larger limit, simplify the source document or split it if your upload service permits." },
      { q: "Are KB and MB the same as the upload portal uses?", a: "Lazy PDF calculates 1 KB as 1024 bytes and 1 MB as 1,048,576 bytes. Some portals use decimal units (1000 bytes per KB). If in doubt, choose a slightly smaller target and check the output byte count." },
      { q: "Will compression remove searchable text?", a: "Image-only output is opt-in and removes searchable text, links and interactive forms. Leave it disabled to avoid rasterizing the document. Rewriting signed PDFs can invalidate signatures even without rasterizing." },
      { q: "What is the maximum input file size?", a: "This compressor accepts PDFs up to 50 MB. Processing speed depends on device memory and document complexity." },
      { q: "Are my PDFs uploaded?", a: "No. Compression takes place locally in your browser." },
    ],
    conclusion: "Choose a compression method and target size, then review the actual result. No target is guaranteed, and small image-based PDFs may be hard to read.",
  }),
  split: (base) => ({
    h1: "Split PDF — Extract Pages from PDF Online Free",
    metaTitle: "Split PDF Online Free — Extract PDF Pages In-Browser | Lazy PDF",
    metaDescription:
      "Split PDF files online for free. Extract a page range or split into individual pages — instantly, in your browser. No upload, no watermark.",
    faqs: base.faqs,
  }),
  "pdf-to-word": (base) => ({
    h1: "Convert PDF to Word — Free PDF to DOCX Converter",
    metaTitle: "PDF to Word Online Free — Convert PDF to DOCX | Lazy PDF",
    metaDescription:
      "Convert PDF to Word online free. Turn PDF text into an editable .docx file in your browser — no upload, no sign-up, no watermark.",
    faqs: base.faqs,
  }),
  "word-to-pdf": (base, tool) => ({
    h1: "Word to PDF — Convert DOCX to PDF Online Free",
    metaTitle: "Word to PDF Online Free — Convert DOCX to PDF | Lazy PDF",
    metaDescription:
      "Convert Word to PDF online free. Turn any .docx file into a shareable PDF — no upload, no watermark, no sign-up.",
    intro:
      `Need to convert a Word document to PDF without installing desktop software? ${P}'s Word to PDF tool handles the conversion securely. Your file is processed and discarded — it is not stored or shared.\n\n` +
      `This tool preserves document structure, formatting, and images during conversion. It works on any modern browser, so you can convert DOCX files from Windows, macOS, Linux, ChromeOS, iPad, or a phone.`,
    benefits: [
      { title: "Private by design", body: `Files are processed only for conversion and are not retained, logged, or reused.` },
      { title: "No installation", body: `Open ${P} in any modern browser and convert your DOCX in seconds — nothing to download or update.` },
      { title: "Free forever", body: `No sign-up or watermarks; file and device limits apply. ${P} is free for personal and professional use.` },
      { title: "Works on any device", body: `Chrome, Safari, Firefox, Edge on desktop, laptop, tablet, or phone — the same clean interface, the same fast results.` },
      { title: "Formatting preserved", body: `The converter keeps document structure, headings, tables, images, and page layout as faithfully as possible.` },
      { title: "No sign-up required", body: `No accounts, no email captures, no hoops. Just open the tool and convert.` },
    ],
    features: [
      `Drag-and-drop DOCX upload`,
      `Instant PDF preview after conversion`,
      `Preserves headings, tables, and images`,
      `Supports multi-page documents`,
      `Works on mobile and desktop`,
      `No watermark on output`,
      `No account required`,
      `Fast browser-based conversion`,
    ],
    howTo: [
      { name: `Open the ${tool.name} tool`, text: `Head to ${P} and click ${tool.name}. The tool loads instantly in your browser.` },
      { name: "Upload your DOCX", text: `Drag your Word document into the upload zone, or click to browse.` },
      { name: "Convert to PDF", text: `Click Convert. Your DOCX is processed and the PDF is generated for preview and download.` },
      { name: "Preview the result", text: `Review the PDF right inside the browser.` },
      { name: "Download your file", text: `Click Download to save the finished PDF.` },
    ],
    useCases: [
      { title: "Business and legal", body: `Convert proposals, contracts, and reports to PDF for reliable sharing.` },
      { title: "Students and educators", body: `Turn assignments and lecture notes into portable PDFs.` },
      { title: "Freelancers and consultants", body: `Send invoices and reports that look consistent on any device.` },
      { title: "Everyday personal use", body: `Convert resumes, letters, and notes into shareable PDFs.` },
    ],
    tips: [
      `For best results, use a standard .docx file created in Word, Google Docs, or LibreOffice.`,
      `Check the preview before downloading to confirm formatting, tables, and images look correct.`,
      `If the document is very large, conversion may take longer depending on your device and browser.`,
      `Use a modern browser for the most reliable conversion quality.`,
    ],
    problems: [
      { problem: "The DOCX won't load.", solution: `Confirm the file has a .docx extension and isn't corrupted. If it opens in Word or Google Docs, try re-saving it and uploading the fresh copy.` },
      { problem: "The conversion output looks different from Word.", solution: `Complex layouts, floating objects, and custom fonts may render slightly differently. Try simplifying the source document if needed.` },
      { problem: "My browser feels slow with a huge file.", solution: `Very large documents can hit browser memory limits. Try a smaller document or split the content before converting.` },
      { problem: "An image or table is missing.", solution: `Some embedded objects may not translate perfectly. Re-insert the image or table as a standard Word object and reconvert.` },
    ],
    faqs: [
      { q: "Is Lazy PDF's Word to PDF tool free?", a: "Yes. Every tool on Lazy PDF is free with no page limits, no watermarks, and no sign-up." },
      { q: "Do I need to create an account?", a: "No. Word to PDF works instantly — no email, no password, no account setup." },
      { q: "Are my files uploaded to a server?", a: "No. Your DOCX is converted in your browser and is not stored or shared." },
      { q: "Is Word to PDF safe for confidential documents?", a: "Yes. Files are processed only for conversion and are not retained." },
      { q: "Which browsers are supported?", a: "It works on the latest Chrome, Edge, Firefox, Safari, Brave, Opera, and other Chromium-based browsers on desktop and mobile." },
      { q: "Does it work on mobile?", a: "Yes. The interface adapts to phones and tablets. Very large documents may be slower on older mobile devices." },
      { q: "Is there a file size limit?", a: "There's no hard cap — the practical limit is your device's memory." },
      { q: "Will the output PDF have a watermark?", a: "Never. Files you export are clean copies of the converted document — no Lazy PDF branding is added." },
      { q: "How is this different from Adobe Acrobat?", a: "Adobe Acrobat is a paid desktop suite. Lazy PDF is free, browser-based, and focused on the specific conversion tasks people actually need." },
      { q: "Can I use this for commercial work?", a: "Yes. The tool is free for personal and commercial use." },
    ],
    conclusion:
      `${P}'s Word to PDF tool gives you a fast, private, and free way to convert DOCX files without giving up control of your documents. No accounts, no uploads, no watermarks. Try it now, then explore the rest of our PDF toolkit for merging, splitting, converting, and securing documents.`,
  }),
};


function prioritySeo(tool: ToolMeta, base: ToolSeo): ToolSeo | undefined {
  const data: Record<string, {title:string; description:string; input:string; action:string; detail:string; faq: FaqItem[]; features:string[]}> = {
    "jpg-to-pdf": {title:"JPG to PDF Online Free – Convert JPEG Images | Lazy PDF",description:"Convert one or more JPG or JPEG photos to a PDF in your browser. Reorder images and retain their proportions without uploading files.",input:"Choose JPG or JPEG images.",action:"Arrange photos in the desired order and click Create PDF.",detail:"The converter embeds supported JPEG files directly instead of recompressing them, and creates one page per image. Check orientation and page proportions before submitting a scan or photo.",features:["Multiple JPEG images","Reorder pages","Direct JPEG embedding","No account or upload required"],faq:[{q:"Can I combine multiple JPGs into one PDF?",a:"Yes. Add the images, reorder them and create one PDF with a page per image."},{q:"Does JPG to PDF reduce image quality?",a:"Supported JPEG images are embedded directly. Their pixel data is not deliberately recompressed. Check orientation and color in your PDF viewer."}]},
    "pdf-to-jpg": {title:"PDF to JPG Online Free – Convert Pages | Lazy PDF",description:"Convert selected PDF pages to JPG, preview image quality, and download individual images or a ZIP. Free, with no sign-up required.",input:"Choose a PDF and enter its password if required.",action:"Choose image quality, select all pages or specific pages, preview the output, then click Convert to JPG.",detail:"Choose a target resolution from 96 to 300 DPI, subject to safe canvas limits. Every PDF page is rendered into its own JPEG. This preserves the visible page composition subject to rendering and JPEG compression. It is not an extraction of individual embedded photos; JPG is a lossy image format.",features:["One JPG per page","ZIP and individual image downloads","Select one or multiple pages","Local processing","Password input for protected PDFs"],faq:[{q:"Can I convert all PDF pages at once?",a:"Yes. The ZIP contains an image for every rendered page. You can select any combination of pages, such as pages 3 and 7, and preview or download each converted image individually. A single selected page can be downloaded directly."},{q:"Is JPG lossless?",a:"No. JPG uses lossy encoding. Choose PDF to PNG if lossless pixel encoding is important."}]},
    "pdf-to-word": {title:"PDF to Word Online Free – Editable DOCX | Lazy PDF",description:"Convert PDF to Word in your browser. Reconstruct editable paragraphs and aligned tables or preserve visible pages with images. No account required.",input:"Choose a readable PDF.",action:"Choose Editable document and tables or Preserve appearance, then export to Word.",detail:"Editable mode uses PDF text coordinates to infer paragraphs, text sizes and aligned tables. Exact fonts, images and complex layout are not reconstructed. Pages without extractable text need OCR first. Visual mode puts page images in DOCX for appearance, not editing. Review reading order and all pages.",features:["Editable text and inferred tables","Visual page-image mode","Local processing","No mandatory account"],faq:[{q:"Can I edit the converted Word text?",a:"Yes in Editable text mode for PDFs with selectable text. Visual mode is image-based."},{q:"Can I edit a scanned PDF in Word?",a:"Scanned pages need OCR before text export. Use visual mode to keep page images."},{q:"Will the layout be identical?",a:"No exact layout is guaranteed. Visual mode preserves appearance more closely; editable mode prioritizes text."}]},
    "word-to-pdf": {title:"Word (DOCX) to PDF Online Free – Convert DOCX | LazyPDF",description:"Convert DOCX to PDF online for free. Choose a Word document up to 4 MB, use our conversion service and check the layout before downloading.",input:"Choose a DOCX document up to 4 MB.",action:"Click Convert Word to PDF. Your selected file is sent to the conversion service.",detail:"Server-assisted Office rendering aims to retain tables, images, margins and page breaks. Missing fonts, fields and complex Word features can alter layout. The service uses temporary files and attempts cleanup.",features:["DOCX input up to 4 MB","Server-assisted Office rendering","PDF validation","Preview before download"],faq:[{q:"Does Word to PDF preserve formatting?",a:"It aims to preserve formatting; fonts and advanced Word features can render differently. Review the PDF before sharing."},{q:"Are my files uploaded?",a:"Yes. The selected DOCX is sent to the conversion service for processing."},{q:"Can I convert old DOC files?",a:"Only DOCX is currently supported. Save the document as DOCX first."}]},
    "excel-to-pdf": {title:"Excel to PDF Online Free – Convert XLS & XLSX | Lazy PDF",description:"Convert XLS or XLSX workbooks up to 4 MB to PDF. Choose fit-to-width, original print settings, paper size and orientation.",input:"Choose an XLS or XLSX workbook up to 4 MB.",action:"Choose the print layout and click Convert Excel to PDF.",detail:"The server-assisted converter renders printable workbook pages. Use original print settings for prepared print areas, or fit-to-width to keep related columns together. Wide sheets may need larger paper. PDF is a static export, not an editable spreadsheet.",features:["XLS and XLSX input","Fit-to-width or fit-to-page","Original print settings","Paper and orientation controls"],faq:[{q:"How can I avoid cut-off columns?",a:"Try fit-to-width and landscape orientation or a wider paper size. Check all exported pages."},{q:"Are formulas editable in the PDF?",a:"No. A PDF represents printable workbook content."},{q:"Is the workbook uploaded?",a:"Yes. The file is sent to the conversion service, which uses temporary files and attempts cleanup."}]},
    "merge": {title:"Merge PDF Online Free – Combine PDF Files | Lazy PDF",description:"Combine two or more PDF files in your chosen order, locally in your browser. Review page counts and download a single merged PDF.",input:"Choose at least two readable PDFs.",action:"Reorder files and click Merge PDF.",detail:"The merger copies source pages into a new PDF without rendering them to images. Page appearance and searchable text are generally retained. Document-level bookmarks, interactive forms and signature validity are not guaranteed to survive a merge.",features:["Multiple PDFs","Reorder files","Page-copy operation","Local processing"],faq:[{q:"Does merging reduce page quality?",a:"Pages are copied rather than rasterized. Review forms, links and bookmarks because document-level features can change."},{q:"Can I reorder PDFs?",a:"Yes. Use the arrow controls before merging."}]},
    "split": {title:"Split PDF Online Free – Extract PDF Pages | Lazy PDF",description:"Extract a selected page range from a PDF without uploading the file. Preview pages and save a separate PDF.",input:"Choose a readable PDF.",action:"Enter the start and end page numbers, or select a range using page previews.",detail:"The splitter copies the requested pages into a separate PDF. Select multiple comma-separated ranges to combine selected pages in order or download separate PDFs in a ZIP. It does not rasterize the pages, but document-level features such as bookmarks or interactive form definitions may change.",features:["Inclusive page range","Page previews","Page-copy operation","Local processing"],faq:[{q:"Can I extract a single page?",a:"Yes. Enter the same number in both range fields."},{q:"Will splitting remove the original pages?",a:"No. The source file stays unchanged; the output is a new PDF."}]}
  };
  const item = data[tool.slug];
  if (!item) return undefined;
  const local = !["word-to-pdf", "excel-to-pdf", "powerpoint-to-pdf"].includes(tool.slug);
  return { ...base, h1: item.title.split(" – ")[0], metaTitle: item.title, metaDescription: item.description,
    intro: item.description + "\n\n" + item.detail,
    benefits: [{title:local ? "Local processing" : "Clearly labelled conversion",body:local ? "Selected files are processed in your browser." : "The selected Office file is sent to our conversion service."},{title:"Free to use",body:"No mandatory account. File and device limits apply."},{title:"Review your result",body:"Keep the source document and inspect the output before sharing."}],
    features:item.features,
    howTo:[{name:"Choose your file",text:item.input},{name:"Set options and convert",text:item.action},{name:"Review and download",text:"Check the output and save the result."}],
    useCases:[],tips:["Keep your original file.","Check all pages before submitting the output.","For complex layouts, review fonts, small text and interactive features."],
    problems:[{problem:"The file cannot be processed.",solution:"Check the file format, size, password protection and whether the original opens correctly."}],
    faqs:[...item.faq,{q:"Is this tool free?",a:"Yes. No mandatory account; file and device limits apply."}],conclusion:item.detail };
}

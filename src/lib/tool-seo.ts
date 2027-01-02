import { workflows, stepsFor } from "./tool-workflows.ts";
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

export function getToolSeo(tool: ToolMeta): ToolSeo {
  const base = defaultSeo(tool);
  const override = OVERRIDES[tool.slug];
  const seo = override ? { ...base, ...override(base, tool) } : base;
  const special: Record<string, { intro: string; faq: FaqItem; features: string[] }> = {
    "edit": {
      intro: "Add and move text, images, signatures, shapes and notes. You can also replace supported selectable text in a PDF that uses a standard font. Both workflows process your document on your device.",
      faq: { q: "Can I edit existing text in a PDF?", a: "Choose Replace original text to edit eligible text written in a standard PDF font. The replacement must fit in the original space. For a scanned page, use Add text and annotations." },
      features: ["Add text and images", "Replace supported original text", "Move and resize added objects", "Draw, highlight and add visual signatures", "Reorder and rotate pages", "Undo and redo"],
    },
    "pdf-to-excel": { intro: "Infer spreadsheet rows and columns from PDF text or run local OCR on scanned pages during export. Export one worksheet per page and check recognized values, especially in complex or merged cells.", faq:{q:"Are formulas restored?",a:"No. The PDF contains displayed values, not original spreadsheet formulas."},features:["Inferred rows and columns","OCR for scanned pages","Worksheet per page","Local processing"] },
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
  return {
    ...seo, h1: tool.name, metaTitle: tool.name + " Online Free | Lazy PDF",
    metaDescription: tool.slug === "edit" ? "Edit PDF online. Add text, images, signatures, highlights and drawings, reorder pages and download your edited copy. No account required." : info.intro,
    intro: info.intro, features: info.features, faqs: [info.faq],
  };
}

function defaultSeo(tool: ToolMeta): ToolSeo {
  const steps = workflows[tool.slug];
  return {
    h1: tool.name + " Online",
    metaTitle: tool.name + " Online Free | Lazy PDF",
    metaDescription: tool.description,
    intro: tool.description,
    benefits: [], features: [], useCases: [], problems: [], tips: [], conclusion: "",
    howTo: stepsFor(tool.slug),
    faqs: steps ? [{ q: steps[3], a: steps[4] }] : [],
  };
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
  metadata: () => ({
    h1: "Check PDF Version and Edit Metadata",
    metaTitle: "PDF Version Checker and Metadata Editor | LazyPDF",
    metaDescription: "Check which PDF version your document declares and see the page count. View or edit the title, author and keywords in your browser without uploading the file.",
  }),
  unlock: () => ({
    h1: "Unlock PDF – Free PDF Password Remover",
    metaTitle: "PDF Password Remover – Unlock PDF Online | LazyPDF",
    metaDescription: "Remove a known PDF password locally in your browser. Open a document you are authorized to unlock and save an unencrypted copy. No account required.",
  }),
  rotate: () => ({
    h1: "Rotate PDF Online Free",
    metaTitle: "Rotate PDF Online Free – Save Page Rotation | LazyPDF",
    metaDescription: "Rotate one PDF page, selected pages, or the whole file by 90° or 180°. Download a copy that opens upright. Free, with no upload or account.",
    intro: "Fix sideways scans and upside-down PDF documents by rotating selected pages or the entire document 90°, 180° or 270°. Lazy PDF processes the document in your browser without uploading it. Download a corrected copy and check its orientation before sharing or printing.",
    benefits: [{ title: "Private processing", body: "Your document is processed locally in your browser." }, { title: "Permanent rotation", body: "Save a corrected PDF rather than temporarily rotating the view in a reader." }],
    features: ["90°, 180° and 270° rotation", "Selected-page or whole-document rotation", "Page thumbnails and undo/redo", "Browser-based processing", "Download a corrected PDF"],
    howTo: [{ name: "Select a PDF", text: "Open the document you want to rotate." }, { name: "Choose rotation", text: "All pages start selected. For just one page, use the arrow on its thumbnail. For a group, clear All pages, select the thumbnails and choose an angle." }, { name: "Download", text: "Choose Apply Rotation and save the new PDF. Reopen the file to verify the page orientation." }],
    useCases: [
      { title: "Fix one sideways page", body: "If page 2 is the only page turned clockwise, use the counterclockwise arrow on its thumbnail. Apply Rotation and reopen the download to check that pages 1 and 3 stayed upright." },
      { title: "Correct upside-down backs in a double-sided scan", body: "Clear All pages, then select the inverted backs and choose 180°. Check the thumbnails after any cover or skipped blank page before assuming that every even page needs rotation." },
    ],
    tips: ["Keep your original PDF.", "Check the result in a PDF reader before sharing."],
    problems: [{ problem: "PDF is password protected", solution: "Unlock the document with its known password before rotating it." }],
    faqs: [{ q: "How can I rotate a PDF online for free?", a: "Select your PDF, choose the rotation angle and download the corrected document." }, { q: "Does rotating a PDF permanently save the orientation?", a: "The downloaded copy saves the rotation, unlike rotating the view in a PDF reader." }, { q: "Can I rotate a PDF without uploading it?", a: "Yes. This tool processes the selected PDF locally in your browser." }],
    conclusion: "Correct the orientation of your PDF and download a new copy without sending the document to a server.",
  }),
  flatten: () => ({
    h1: "Flatten PDF Online Free",
    metaTitle: "Flatten PDF Online – Make Form Fields Static | LazyPDF",
    metaDescription: "Flatten completed PDF form fields and keep existing page text searchable, or make an image copy of every page. Free, with no upload or account.",
    intro: "Flatten a completed PDF form to convert interactive field values into regular page content, or choose Flatten entire PDF to create an image-based copy of visible pages. Both modes run locally in your browser. Form flattening preserves searchable page text; image-based flattening removes searchable text, links, interactive fields and digital signatures. Neither mode is encryption or secure redaction.",
    benefits: [{ title: "Preserve filled values", body: "Convert supported interactive form fields into page content." }, { title: "Flatten regular PDFs", body: "Render visible pages into an image-based copy when there are no interactive fields." }, { title: "Private processing", body: "The selected PDF is processed locally." }],
    features: ["Flatten supported PDF form fields", "Image-based full-page flattening", "Browser-based processing", "Download a separate PDF copy"],
    howTo: [{ name: "Select your PDF", text: "Open a regular PDF or a completed form saved with its intended values." }, { name: "Choose a flattening method", text: "Read the field count. Choose Flatten form fields to keep existing page text searchable, or Flatten entire PDF for an image copy." }, { name: "Download and review", text: "Reopen the saved copy and press Tab. Previously fillable boxes should no longer take focus. Compare names, dates and ticks with the original." }],
    useCases: [{ title: "Share completed forms", body: "Create a copy with form fields that cannot be edited as interactive fields." }, { title: "Share a visual copy", body: "Create image-based pages when interactive features are not needed. Check that all intended annotations render." }],
    tips: ["Keep the editable original. Flatten a copy before digital signing, as saving changes can invalidate a certificate signature.", "Image-based flattening may increase file size and removes selectable text.", "Check the exported file before submitting it."],
    problems: [
      { problem: "No interactive form fields found", solution: "Choose Flatten entire PDF if an image-based copy is acceptable." },
      { problem: "Answers are missing or cut off", solution: "Reopen the editable original in a form-capable PDF reader. Check long answers and checkboxes after clicking away from their fields. Correct and save any missing answers, then flatten a fresh copy and compare it with the original." },
      { problem: "An annotation is missing", solution: "Some annotations may not render or flatten as expected. Review the output and retain the original." },
    ],
    faqs: [{ q: "What does flattening a PDF mean?", a: "Form flattening converts supported interactive fields into page content. Full-page flattening recreates visible pages as images." }, { q: "Can I flatten a regular PDF without form fields?", a: "Yes. Choose Flatten entire PDF to create an image-based copy. Searchable text and interactive features will be lost." }, { q: "Can I edit a flattened PDF?", a: "Flattened fields are no longer interactive, but PDF editing software may still modify page content." }, { q: "Is flattening the same as password protection?", a: "No. Flattening does not encrypt the document or prevent all editing." }],
    conclusion: "Choose the flattening method that fits your document, review the exported copy and retain the original.",
  }),
  compress: (base) => ({
    h1: "Compress PDF Online — Reduce PDF Size in KB or MB",
    metaTitle: "Compress PDF Online – 100 KB, 200 KB or 1 MB | LazyPDF",
    metaDescription: "Reduce PDF file size in your browser. Set a target such as 100 KB, 200 KB or 1 MB, then check the actual file size and readability before downloading.",
    intro: "Reduce PDF file size for email, applications or storage. Use the PDF upload check to compare the original and compressed file against the size limit on your application form. Check the page count, whether the file opens without a password and whether the pages checked contain selectable text. The checker and compressor run in your browser.",
    benefits: [
      { title: "Private processing", body: "Compression runs in your browser. No document upload is needed." },
      { title: "Exact size check", body: "Set a maximum in bytes, KB or MB. If the original already fits, use the preview and download it unchanged." },
      { title: "Control over quality", body: "Image-only output is disabled by default. Enable it explicitly only if losing searchable text and interactive features is acceptable." },
    ],
    features: ["Exact upload limits in bytes, KB or MB", "Original and output PDF checks", "Adaptive image quality and DPI", "Preview before download", "Local processing", "PDFs up to 50 MB"],
    howTo: [
      { name: "Select a PDF", text: "Choose a non-empty PDF up to 50 MB." },
      { name: "Set a target size", text: "Enter the maximum size from your upload form. Choose Bytes for an exact limit, or leave the target blank for ordinary compression." },
      { name: "Choose a method", text: "Choose Recommended for automatic compression or High quality to prioritize text and image detail. Leave image-only output disabled if you need searchable text or interactive features." },
      { name: "Compress or preview the original", text: "Compress a file that exceeds the limit. If it already fits, preview and download the original." },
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
      { q: "How do I compress a PDF to 1 MB?", a: "Use the 1 MB shortcut for a 1,048,576-byte cap. If the upload limit is strictly 1,000,000 bytes, select Bytes and enter 1000000. Compare the output size with the portal’s limit before submitting." },
      { q: "Why is my compressed PDF still above the target size?", a: "Every PDF has document overhead, and text, images and page count affect the minimum practical size. Choose a larger limit, simplify the source document or split it if your upload service permits." },
      { q: "Are KB and MB the same as the upload portal uses?", a: "Lazy PDF uses 1,024 bytes for KB and 1,048,576 bytes for MB. If your portal uses a decimal 200 KB maximum, choose 200,000 bytes. Enter the exact byte limit directly when the portal gives one." },
      { q: "Will compression remove searchable text?", a: "Image-only output is opt-in and removes searchable text, links and interactive forms. Leave it disabled to avoid rasterizing the document. Rewriting signed PDFs can invalidate signatures even without rasterizing." },
      { q: "What is the maximum input file size?", a: "This compressor accepts PDFs up to 50 MB. Processing speed depends on device memory and document complexity." },
      { q: "Are my PDFs uploaded?", a: "No. Compression takes place locally in your browser." },
    ],
    conclusion: "Choose a compression method and target size, then review the actual result. No target is guaranteed, and small image-based PDFs may be hard to read.",
  }),
};

function prioritySeo(tool: ToolMeta, base: ToolSeo): ToolSeo | undefined {
  const data: Record<string, {title:string; description:string; input:string; action:string; detail:string; faq: FaqItem[]; features:string[]}> = {
    "jpg-to-pdf": {
      title: "JPG to PDF Converter – Combine Photos Online | LazyPDF",
      description: "Convert JPG or JPEG photos to one PDF for free. Reorder images, choose A4 or Letter, and check whether the PDF fits your upload limit before downloading.",
      input: "Choose one or more JPG or JPEG images.",
      action: "Use the up and down arrows to arrange the pages. Choose Original image size, A4, or US Letter, then select Create PDF.",
      detail: "Combine JPG or JPEG photos into one PDF, with one photo per page. Choose Original image size to keep each photo's proportions, or A4 or US Letter for standard sheet sizes. A4 and US Letter automatically orient each sheet to match its photo and allow you to add margins. The converter runs in your browser and embeds the JPEGs without re-encoding them.",
      features: ["Multiple JPGs in one PDF", "Reorder pages", "A4, US Letter, and original image size", "Optional margins on standard paper", "Local conversion"],
      faq: [
        { q: "Can I combine multiple JPGs into one PDF?", a: "Yes. Add the images, arrange them in the list, and create a single PDF with one page per photo." },
        { q: "Which page size should I choose for printing?", a: "Choose A4 or US Letter to match your paper. Add a margin when your printer needs space at the edges, then check the print preview." },
        { q: "Does converting JPG to PDF reduce photo quality?", a: "LazyPDF embeds the JPEG data without re-encoding it. The photo fits within the page size and margins you select." },
      ],
    },
    "pdf-to-jpg": {title:"PDF to JPG Online Free – Convert Pages | Lazy PDF",description:"Convert selected PDF pages to JPG, preview image quality, and download individual images or a ZIP. Free, with no sign-up required.",input:"Choose a PDF and enter its password if required.",action:"Choose image quality, select all pages or specific pages, preview the output, then click Convert to JPG.",detail:"Choose a target resolution from 96 to 300 DPI, subject to safe canvas limits. Every PDF page is rendered into its own JPEG. This preserves the visible page composition subject to rendering and JPEG compression. It is not an extraction of individual embedded photos; JPG is a lossy image format.",features:["One JPG per page","ZIP and individual image downloads","Select one or multiple pages","Local processing","Password input for protected PDFs"],faq:[{q:"Can I convert all PDF pages at once?",a:"Yes. The ZIP contains an image for every rendered page. You can select any combination of pages, such as pages 3 and 7, and preview or download each converted image individually. A single selected page can be downloaded directly."},{q:"Is JPG lossless?",a:"No. JPG uses lossy encoding. Choose PDF to PNG if lossless pixel encoding is important."}]},
    "pdf-to-word": {title:"PDF to Word Online Free – Editable DOCX | Lazy PDF",description:"Convert PDF to Word in your browser. Export editable text and tables, recognize scans with OCR, or preserve each page’s appearance. No account required.",input:"Choose a readable PDF.",action:"Choose Editable document and tables or Preserve appearance, then export to Word.",detail:"Editable mode uses PDF text coordinates to infer paragraphs, text sizes and aligned tables. Exact fonts, images and complex layout are not reconstructed. Editable mode can run local OCR on pages without selectable text. Visual mode puts page images in DOCX for appearance, not editing. Review reading order and all pages.",features:["Editable text and inferred tables","OCR for scanned pages","Visual page-image mode","Local processing","No mandatory account"],faq:[{q:"Can I edit the converted Word text?",a:"Yes. Choose Editable document and tables to export text you can edit in Word."},{q:"Can I edit a scanned PDF in Word?",a:"Choose Editable document and tables, keep OCR enabled and select the scan language. Review the recognized words and formatting in Word."},{q:"Will the layout be identical?",a:"No exact layout is guaranteed. Visual mode preserves appearance more closely; editable mode prioritizes text."}]},
    "word-to-pdf": {title:"Word (DOCX) to PDF Online Free – Convert DOCX | LazyPDF",description:"Convert DOCX to PDF online for free. Choose a Word document up to 4 MB, use our conversion service and check the layout before downloading.",input:"Choose a DOCX document up to 4 MB.",action:"Click Convert Word to PDF. Your selected file is sent to the conversion service.",detail:"Server-assisted Office rendering aims to retain tables, images, margins and page breaks. Missing fonts, fields and complex Word features can alter layout. The service uses temporary files and attempts cleanup.",features:["DOCX input up to 4 MB","Server-assisted Office rendering","PDF validation","Preview before download"],faq:[{q:"Does Word to PDF preserve formatting?",a:"It aims to preserve formatting; fonts and advanced Word features can render differently. Review the PDF before sharing."},{q:"Are my files uploaded?",a:"Yes. The selected DOCX is sent to the conversion service for processing."},{q:"Can I convert old DOC files?",a:"Only DOCX is currently supported. Save the document as DOCX first."}]},
    "excel-to-pdf": {title:"Excel to PDF Online Free – Convert XLS & XLSX | Lazy PDF",description:"Convert XLS or XLSX workbooks up to 4 MB to PDF. Choose fit-to-width, original print settings, paper size and orientation.",input:"Choose an XLS or XLSX workbook up to 4 MB.",action:"Choose the print layout and click Convert Excel to PDF.",detail:"The server-assisted converter renders printable workbook pages. Use original print settings for prepared print areas, or fit-to-width to keep related columns together. Wide sheets may need larger paper. PDF is a static export, not an editable spreadsheet.",features:["XLS and XLSX input","Fit-to-width or fit-to-page","Original print settings","Paper and orientation controls"],faq:[{q:"How can I avoid cut-off columns?",a:"Try fit-to-width and landscape orientation or a wider paper size. Check all exported pages."},{q:"Are formulas editable in the PDF?",a:"No. A PDF represents printable workbook content."},{q:"Is the workbook uploaded?",a:"Yes. The file is sent to the conversion service, which uses temporary files and attempts cleanup."}]},
    "merge": {title:"Merge PDF Online Free – Combine PDF Files | Lazy PDF",description:"Combine two or more PDF files in your chosen order, locally in your browser. Review page counts and download a single merged PDF.",input:"Choose at least two readable PDFs.",action:"Reorder files and click Merge PDF.",detail:"The merger copies source pages into a new PDF without rendering them to images. Page appearance and searchable text are generally retained. Document-level bookmarks, interactive forms and signature validity are not guaranteed to survive a merge.",features:["Multiple PDFs","Reorder files","Page-copy operation","Local processing"],faq:[{q:"Does merging reduce page quality?",a:"Pages are copied rather than rasterized. Review forms, links and bookmarks because document-level features can change."},{q:"Can I reorder PDFs?",a:"Yes. Use the arrow controls before merging."}]},
    "split": {title:"Split PDF Online Free – Extract PDF Pages | Lazy PDF",description:"Extract a selected page range from a PDF without uploading the file. Preview pages and save a separate PDF.",input:"Choose a readable PDF.",action:"Enter the start and end page numbers, or select a range using page previews.",detail:"The splitter copies the requested pages into a separate PDF. Select multiple comma-separated ranges to combine selected pages in order or download separate PDFs in a ZIP. It does not rasterize the pages, but document-level features such as bookmarks or interactive form definitions may change.",features:["Inclusive page range","Page previews","Page-copy operation","Local processing"],faq:[{q:"Can I extract a single page?",a:"Yes. Enter the same number in both range fields."},{q:"Will splitting remove the original pages?",a:"No. The source file stays unchanged; the output is a new PDF."}]}
  };
  const item = data[tool.slug];
  if (!item) return undefined;
  const local = !["word-to-pdf", "excel-to-pdf", "powerpoint-to-pdf"].includes(tool.slug);
  return { ...base, h1: item.title.split(" – ")[0], metaTitle: item.title, metaDescription: item.description,
    intro: item.detail,
    benefits: [{title:local ? "Local processing" : "Clearly labelled conversion",body:local ? "Selected files are processed in your browser." : "The selected Office file is sent to our conversion service."},{title:"Free to use",body:"No mandatory account. File and device limits apply."},{title:"Review your result",body:"Keep the source document and inspect the output before sharing."}],
    features:item.features,
    howTo:[{name:"Choose your file",text:item.input},{name:"Set options and convert",text:item.action},{name:"Review and download",text:"Check the output and save the result."}],
    useCases:[],tips:["Keep your original file.","Check all pages before submitting the output.","For complex layouts, review fonts, small text and interactive features."],
    problems:[{problem:"The file cannot be processed.",solution:"Check the file format, size, password protection and whether the original opens correctly."}],
    faqs:[...item.faq,{q:"Is this tool free?",a:"Yes. No mandatory account; file and device limits apply."}],conclusion:"" };
}

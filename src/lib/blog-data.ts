import { LANGUAGE_ANNOUNCEMENT, LANGUAGE_GUIDES } from "./language-blog";

export interface BlogAuthor {
  slug: string;
  name: string;
  bio: string;
  role: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  authorSlug: string;
  publishedAt: string; // ISO
  updatedAt?: string;
  language?: string;
  translationGroup?: string;
  noindex?: boolean;
  /** Markdown body */
  content: string;
}

export const AUTHORS: BlogAuthor[] = [
  {
    slug: "lazy-pdf-team",
    name: "LazyPDF Editorial",
    bio: "Guides published by LazyPDF, the PDF toolkit. Examples are illustrative unless identified as measured results. We welcome corrections through the Contact page.",
    role: "Site publisher",
  },
];

export const CATEGORIES = [
  { slug: "tutorials", name: "Tutorials" },
  { slug: "pdf-tips", name: "PDF Tips" },
  { slug: "security", name: "Security" },
  { slug: "productivity", name: "Productivity" },
  { slug: "languages", name: "Language guides" },
];

export const POSTS: BlogPost[] = [
  LANGUAGE_ANNOUNCEMENT,
  ...LANGUAGE_GUIDES,
  {
    "slug": "prepare-pdf-government-job-application",
    "title": "How to Prepare PDF Documents for Government Job Applications in India",
    "excerpt": "Organize certificates, photographs and application documents, meet the stated upload limits, preserve signatures and verify every PDF before submitting.",
    "category": "tutorials",
    "tags": [
      "government job application pdf",
      "document upload",
      "certificates",
      "compress pdf"
    ],
    "content": "A recruitment application can be delayed by a document that is perfectly valid on paper but unsuitable for an online upload field. The file may exceed a size limit, contain the wrong page, open sideways, or be in a format that the portal does not accept. Preparing documents in a deliberate order is usually easier than attempting to repair every problem while the application is open.\n\nThis guide explains a reusable PDF preparation workflow for Indian government recruitment applications. It is not a list of requirements for a particular examination, department or state. Requirements can differ between recruitment notices, categories and stages. Always follow the current official notification and the instructions displayed beside the relevant upload field.\n\n## 1. Turn the notification into a document checklist\n\nRead the application instructions before taking photographs or scanning documents. Look for the list of required attachments, the accepted file extensions, maximum and minimum file sizes, image dimensions, number of pages, and any directions about self-attestation or electronic signatures. Some recruitment systems ask for a photograph and signature as separate image files, while certificates may have different requirements. Converting every file to PDF by default can therefore create unnecessary problems.\n\nCreate a simple checklist with one row per upload field. Record the document name, accepted format, size limit, page requirement, and whether the attachment is mandatory for your particular application. A spreadsheet or paper notebook is sufficient. If the notification refers to a particular date or prescribed certificate format, note that separately. A PDF tool cannot decide whether a certificate is valid for a recruitment category.\n\nDistinguish the notification from an unofficial summary or social media screenshot. If the upload field and notification seem inconsistent, consult the recruiting authority's official help channel. Do not invent a workaround that changes the meaning of a document.\n\n## 2. Set up a clean folder before editing\n\nKeep the documents you received from issuing institutions in an originals folder. Create a separate working folder and another folder for final submission files. A sensible naming convention could be 01-qualification, 02-certificate and 03-declaration, followed by the proper file extension. These are sample names, not a requirement to upload all three documents.\n\nThe advantage of separating versions is that a failed edit is recoverable. If a compressed certificate becomes unreadable, you can return to the original rather than compressing the already degraded copy again. If a PDF was issued with a digital signature, you still have the unmodified version available.\n\nAvoid using your full identity number, birth date or password in filenames. Application identifiers may be sensitive too, so use only information needed by the portal. Keep the folder on a device you control. A shared computer or public cloud folder may expose personal records to other people. Delete temporary copies from shared devices according to the applicable security rules, and do not make public links to a recruitment document folder.\n\n## 3. Identify documents that should not be edited\n\nA digitally issued PDF may contain a cryptographic signature, document verification code, QR code, or embedded certificate information. A visual image of a signature is different from a digital signature that allows a compatible reader to verify the document's integrity. Even an apparently harmless rewrite, such as merging pages or reducing file size, can invalidate an existing digital signature.\n\nIf the authority asks for an original digitally signed file, preserve the file as downloaded from the official issuing system. Do not convert it into a photograph or recreate it using a PDF editor. If the portal rejects it on size grounds, check whether another upload method or accepted version is available. Contact the authority or issuer when needed instead of modifying evidence and assuming the signature remains valid.\n\nSelf-attestation instructions are also specific to the application. Adding a signature image does not automatically satisfy an instruction that requires a particular method or declaration. Never alter grades, dates, names, official stamps, category information, or other facts on supporting evidence.\n\n## 4. Capture paper records with readable details\n\nWhen scanning a paper certificate, work on a flat surface with even light. Keep the camera parallel to the page and include all edges. Check for reflections on laminated surfaces, shadows near folds, and blurred printing near corners. A high-resolution photograph is not useful if focus is poor or parts of the certificate are missing.\n\nInspect the original image before conversion. Zoom into registration numbers, dates and any small text that the receiving authority may need. Check the front and back when the instructions require both sides. If a photograph is unreadable, retake it instead of trying to restore letters using a filter.\n\nAvoid aggressive automatic cropping. Some scanning applications remove borders, and those borders may contain official information. Use a neutral background and natural color unless the application explicitly requests a particular format. Messaging applications can reduce image quality, so transfer the original image to your computer if possible.\n\nThe [JPG to PDF tool](/jpg-to-pdf) can assemble JPG photographs into a PDF. If your source is PNG, use [PNG to PDF](/png-to-pdf) instead. Keep the photograph files as a separate backup.\n\n## 5. Convert only what the upload field requests\n\nIf the portal needs one qualification document with multiple pages, prepare those pages in the stated order. Open [JPG to PDF](/jpg-to-pdf), select the corresponding photographs, arrange the images, and export. Open the result in a PDF viewer and confirm that the number of pages equals the number of images included.\n\nIf the supporting evidence already consists of separate PDFs and the authority specifically accepts one combined file, use [Merge PDF](/merge-pdf). Check the ordering before downloading. Do not add optional certificates merely because they are available; extra pages can complicate review, increase file size and expose unnecessary information.\n\nWhen an upload field requests one specific page from a larger document, and extracting it is permitted, [Extract PDF Pages](/extract-pdf-pages) can create a separate copy. Compare the printed page identifiers against the preview. Printed page numbers sometimes differ from a viewer's page counter.\n\nA photograph or signature field that accepts only JPEG should remain an image file. Renaming a JPG file with a PDF extension does not convert it, and renaming a PDF to JPG does not produce a valid image.\n\n## 6. Correct sideways pages before compressing\n\nA mixed set of scans can include upright pages and sideways photographs. Fix orientation while you can still inspect the original quality. For a PDF whose pages all need the same correction, [Rotate PDF](/rotate-pdf) is a useful starting point. If only one page is wrong, use page-level rotation in [Edit PDF](/edit-pdf) where available, or separate the affected page with [Split PDF](/split-pdf), correct it, and combine the pages again.\n\nDistinguish a reader's temporary rotation control from an exported correction. A page that looks upright in your current browser tab may reopen sideways on another computer if the rotation was not saved. After downloading, close the preview and open the actual new file independently.\n\nYou can practice this workflow without a real certificate. Download the [three-page mixed-orientation sample](/samples/mixed-orientation.pdf). The second page is intentionally sideways; the printed identifiers are 1, 2 and 3. Correct the orientation, preserve the sequence, and check that every TOP marker reads normally. This is an expected-result exercise, not a claim that every possible source PDF will behave identically.\n\n## 7. Translate file-size limits into a practical target\n\nA portal may specify a limit such as 100 KB, 200 KB, 500 KB or another value. These are examples, not universal government recruitment requirements. Check whether the field also has a minimum size. Some systems calculate a kilobyte as 1,000 bytes, while software may display sizes using 1,024-byte units. Leaving a reasonable margin below the upper limit avoids an output that is accepted in one unit convention but rejected in another.\n\nSuppose your example certificate is 640 KB and the portal permits 200 KB. The required reduction is approximately 68.75 percent when both values use the same units. A 230 KB result is a meaningful improvement but still exceeds that hypothetical limit. A 195 KB output could satisfy the size requirement, provided the actual byte count and visual quality are acceptable.\n\nUse file properties to inspect the saved file rather than estimating from the preview. Do not confuse download size with page dimensions or image resolution. A small PDF can still have large pages, and a single-page document can be many megabytes.\n\n## 8. Choose compression based on the source\n\nOpen [Compress PDF](/compress-pdf) with a working copy. Start with the option intended to preserve searchable text, particularly for certificates generated electronically or documents with selectable words. Structural optimization can reduce redundant PDF data without turning each page into a picture, but an already compact file may not become much smaller.\n\nFor an image-heavy scan that remains above the required limit, stronger image compression may help. Understand its consequences: it can remove the original searchable layer, interactive elements and links, and may blur fine print. Inspect the resulting certificate at a useful zoom level, then compare it with the source. If a stamp or registration number is difficult to read, the output is not suitable simply because the size is smaller.\n\nWhen the portal limit is extremely restrictive, a new scan or a cleaner export from the original document may provide better results than repeated compression. If the requirements appear impossible to meet while preserving legibility, ask the official support channel. Our [100 KB and 200 KB guide](/blog/compress-pdf-to-100kb-or-200kb) explains the trade-offs in more detail.\n\n## 9. Work through a sample application packet\n\nImagine a hypothetical recruitment form with separate fields for a qualification certificate, an application declaration and a photograph. The qualification field accepts a two-page PDF, the declaration field accepts one PDF, and the photograph field accepts JPEG. The specific limits in this exercise are invented for learning purposes.\n\nFirst, scan the two certificate pages and save the originals. Convert only those pages into the qualification PDF. Correct any sideways page and check its order. If the certificate is too large, compress the working copy and verify every required detail. Second, prepare the declaration using the format and signing method described in the example instructions. Do not merge it with the qualification PDF because there is a separate upload field. Third, retain the photograph as JPEG and follow the actual image requirements.\n\nFinally, compare the three prepared files with your checklist. If one fails, work on that file independently. This isolation makes troubleshooting easier because you are not rebuilding unrelated documents whenever a single attachment is rejected. A neat combined packet is useful only when the recipient asks for one.\n\n## 10. Diagnose a rejected upload without changing evidence\n\nRead the exact error message. A size rejection calls for a different response from a format rejection, a network timeout or a validation failure. Check the file extension and open the file using an independent reader. If the viewer cannot open it, return to the source instead of repeatedly uploading a damaged copy.\n\nFor a name-related rejection, use a simpler filename with ordinary letters, numbers and hyphens if the instructions permit it. Avoid special punctuation that the portal might not handle. If the error appears only after clicking submit, distinguish whether the attachment was uploaded successfully but another form field failed validation.\n\nFor an intermittent network failure, check your connection and the official portal status. Follow official instructions about retrying; avoid creating duplicate applications. Do not assume that a file-size problem is responsible for every error. A clear error description and the relevant attachment field are valuable information when contacting official support. Do not send passwords or sensitive certificates to unofficial help accounts.\n\n## 11. Verify before and after uploading\n\nBefore uploading, open each final document directly from the submission folder. Confirm that it is the intended candidate's document, all requested pages are present, the orientation is correct, and important details match the originals. Check the size and extension. Where a digital signature is required, verify it using an appropriate reader.\n\nAfter uploading, inspect the preview or attachment list if the portal provides one. Confirm that each field contains the intended file, rather than relying on memory of which file you selected. Review the final application details before completing the submission. If the portal generates a confirmation or acknowledgment, retain it in a secure location.\n\nDo not treat a successful upload as proof of eligibility or acceptance. The recruiting organization may conduct further review and document verification. Keep the originals available for that process. A file-preparation tool cannot validate recruitment eligibility, certify documents or guarantee acceptance.\n\n## Frequently asked questions\n\n**Can I put every certificate into one PDF?** Only if the official instructions allow or require a combined attachment. When fields are separate, make separate files.\n\n**Is a 100 KB PDF always acceptable?** No. Some fields require other sizes or a minimum quality. A file under the limit may still fail validation for unrelated reasons.\n\n**Can I edit a certificate if the printed details are incorrect?** Do not change official evidence yourself. Contact the issuing institution or recruitment authority for the correct process.\n\n**Do I need an account to prepare ordinary PDFs on LazyPDF?** Its available PDF tools can be used without signing in. Most operations are designed for local processing, while Office-to-PDF conversion uses a server. Check the relevant tool notice and [privacy policy](/privacy-policy).\n\nA successful workflow begins with the current official instructions and ends with an independently checked copy. Use [LazyPDF Labs](/blog/lazypdf-labs-practice-files) to learn the controls on non-sensitive files before preparing your actual application.",
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-16"
  },
  {
    slug: "compress-pdf-to-100kb-or-200kb",
    title: "How to Compress a PDF to 100 KB or 200 KB for Uploads",
    excerpt: "Choose a target file size, check actual bytes, and keep certificates, scans and resumes readable.",
    category: "tutorials",
    tags: ["compress pdf","100 kb","200 kb","upload limit"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-12-16",
    content: `A portal with a maximum of 100 KB or 200 KB may reject a readable document. The right compression method depends on whether the file contains selectable text or photographed pages.

## Confirm the actual limit

Read the individual upload field's instructions. Some portals count 100 KB as 100,000 bytes; some software uses 102,400 bytes. For 200 KB those figures are 200,000 and 204,800. Leave a margin below the stricter limit if possible. Follow file type, page count and dimension requirements too.

## Preserve searchable text first

Open [Compress PDF](/compress-pdf), select a copy and choose or enter the target. Start with the searchable-text option. Compare actual output size with the limit and inspect the text. Structural optimization cannot guarantee every target.

## If the file contains photos or scans

Try stronger image compression only if the output remains readable. Inspect the smallest numbers, stamps, signatures and QR codes if present. Return to the original and use a less aggressive setting when necessary. For a resume, simplify decorative images in the source document and export selectable text rather than rasterizing it.

## Worked size calculations

| Hypothetical original | Target | Reduction needed |
| --- | --- | --- |
| 400 KB | 100 KB | 75% |
| 500 KB | 200 KB | 60% |
| 120 KB | 100 KB | 16.7% |

These are arithmetic examples, not tool benchmark results. Calculate your reduction using actual bytes. Use [Extract PDF Pages](/extract-pdf-pages) only if the portal permits a shorter submission; never discard mandatory evidence to meet a size limit.

## Final submission check

Reopen the export independently, confirm every required page, inspect actual file size and verify details against the original. Keep both a high-quality master and the upload copy. Rewriting signed documents may invalidate digital signatures. Read the [compression quality guide](/blog/compress-pdf-without-losing-quality) and [resume upload guide](/blog/compress-pdf-for-job-application-email) for related workflows.`
  },
  {
    slug: "lazypdf-labs-practice-files",
    title: "LazyPDF Labs: Free PDF Practice Files and Verification Guides",
    excerpt: "Download original synthetic PDFs for rotating pages, flattening forms and extracting tables, with known expected results.",
    category: "tutorials",
    tags: ["lazypdf labs","sample pdf","pdf testing","practice files"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-12-16",
    content: `Practice with documents that have known expected outputs. These original synthetic PDFs contain no real personal records and can be used with LazyPDF or other PDF applications.

## Download the practice files

| File | Contents | Expected checks |
| --- | --- | --- |
| [Mixed orientation](/samples/mixed-orientation.pdf) | Three pages, page 2 sideways | Upright pages in order 1, 2, 3 |
| [Editable application](/samples/practice-form.pdf) | One text field and static reference | Visible answer, field non-interactive after flattening |
| [Expense table](/samples/expense-table.pdf) | Two transactions and a total | Negative sign, decimals and total 100.50 |

The files are intentionally small and simple. They are not representative of complex scans, encrypted files or unusual fonts.

## Rotation exercise

Correct page 2 with [Organize PDF](/organize-pdf) and save a new copy. Reopen it in another reader and verify the TOP markers, page count and sequence. See our [rotation guide](/blog/how-to-rotate-pdf-pages-permanently).

## Flattening exercise

Change the field in the practice application using a compatible PDF viewer and save a working copy. Use [Flatten PDF](/flatten-pdf) in form-field mode. Verify the visible answer, check that the field is no longer interactive and search for DEMO-2026-001. See the [flattening guide](/blog/how-to-flatten-a-pdf).

## Table extraction exercise

Open the expense table with [PDF to Excel](/pdf-to-excel). Verify 120.50 and -20.00, then sum them to obtain 100.50. Check cell types and avoid counting the displayed total as a transaction. See the [table extraction guide](/blog/how-to-convert-pdf-to-excel-extract-tables).

## Record results transparently

Record the filename, date, browser, device, mode, original and output sizes, and pass or fail for each check. Report processing times only after timing repeated runs, separating initial asset loading from the operation itself. Record failures as well as successes.

These are practice instructions and expected values, not measured performance results. We distinguish examples from measurements, avoid unsupported guarantees and explain processing limitations. For corrections or reproducible issues, use the [Contact page](/contact); please do not send confidential files. See [About LazyPDF](/about) and the [privacy policy](/privacy-policy).`
  },
  // --- ORIGINAL 4 ARTICLES ---
  {
    slug: "how-to-merge-pdf-files",
    title: "How to Merge PDF Files: The Complete 2026 Guide",
    excerpt: "Combine PDFs on any device without uploading them to a server. A step-by-step guide with tips, keyboard shortcuts, and privacy notes.",
    category: "tutorials",
    tags: ["merge pdf", "combine pdf", "tutorial"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-06-01",
    updatedAt: "2026-12-16",
    content: `## Why merging PDFs still matters in 2026

Even with cloud drives and shared docs, the PDF is still the format most organizations trust for anything that needs to look identical everywhere. Merging PDFs — combining several separate files into one clean document — is one of the most common tasks people run into: assembling a report, stitching signed contracts, bundling receipts for expenses, or preparing a submission packet.

The problem is that most "merge PDF online" websites you'll find in search results upload your files to their servers. That works, but it's not always appropriate for confidential material, and it's slow when your files are large.

This guide shows you how to merge PDFs the modern way: **in your browser**, without sending the selected local files to a conversion server.

## Step-by-step: merging PDFs online

### 1. Open the Merge PDF tool

Go to Lazy PDF's free [Merge PDF](/merge-pdf) tool. There is no separate application to install.

### 2. Drop your PDFs

Drag every PDF you want to combine into the upload zone, or click to browse. There's no upload progress bar because there's no upload — files are read directly from your device.

### 3. Reorder pages

Drag file tiles into the sequence you want. Zoom into individual pages to check them before combining. You can also drop new files in mid-flow.

### 4. Merge and download

Click **Merge**. Your selected PDFs are processed locally in your browser, and the finished file downloads to your computer.

## Try it now

[Open the Merge PDF tool →](/merge-pdf)

## Practice with sample documents

Download the [three-page practice file](/samples/mixed-orientation.pdf) and [one-page expense table](/samples/expense-table.pdf). Correct the sideways page with [Organize PDF](/organize-pdf) and merge the corrected file with the expense table. The expected output has four pages: identifiers 1, 2, 3 followed by the expense table. Reopen the output and verify order, page count and orientation. Keep signed originals untouched.`
  },
  {
    slug: "compress-pdf-without-losing-quality",
    title: "How to Compress a PDF Without Losing Quality",
    excerpt: "Keep searchable text, understand target file sizes and reduce PDF size without making important details unreadable.",
    category: "pdf-tips",
    tags: ["compress pdf", "reduce pdf size", "quality"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-05-18",
    updatedAt: "2026-12-16",
    content: `A smaller PDF is useful only if its recipient can still read and use it. Start with the least destructive method, especially for resumes, legal documents and certificates.

## Structural optimization versus image compression

The [Lazy PDF compressor](/compress-pdf) first rewrites the document using compact PDF object streams. This does not turn pages into images, so searchable text can remain searchable. It does not necessarily shrink every file: an already optimized PDF may have little redundant structure. Rewriting can also invalidate existing digital signatures.

The optional stronger method renders every page as an image, with adjustable resolution and JPEG quality. This may reduce the size further, but searchable text, links, forms and digital signatures are lost. Low-resolution images can also make fine print unreadable.

## How to meet a file-size limit

1. Open [Compress PDF](/compress-pdf) and select a PDF up to 50 MB.
2. Enter the upload limit or choose 10 KB, 50 KB, 100 KB, 200 KB, 500 KB or 1 MB.
3. Start with Preserve searchable text and compress.
4. If the output is still too large, enable image-based compression only if the document can be flattened.
5. Check the output size in bytes, zoom into small details and download when satisfied.

Some upload services calculate 1 KB as 1000 bytes; Lazy PDF uses 1024 bytes. Leave a small margin when a portal has a strict limit.

## If the target still cannot be reached

No compressor can promise a readable PDF of any arbitrary size. A detailed marksheet at 10 KB may not be legible. If you have the source Word or design file, remove unnecessary backgrounds, crop oversized photos and export it again. If only some pages are needed and the receiving service permits, use [Split PDF](/split-pdf) to extract them.

## Check quality before submitting

Open the downloaded file in a PDF viewer, confirm the page count, zoom in on names and numbers, and try selecting a line of text if searchability matters. Check that links or forms still work if required. Keep the original document in case you need to start again.

For resumes, follow our [job application PDF guide](/blog/compress-pdf-for-job-application-email). The [free PDF compressor](/compress-pdf) processes documents in your browser rather than uploading them to a conversion service.

## Record your compression results

Record original and output bytes, mode, page count and text selectability. Percentage reduction equals (original bytes minus output bytes) divided by original bytes, multiplied by 100. A negative result means the output grew. Use our [synthetic expense table](/samples/expense-table.pdf) as a safe text-only example; it is not representative of image-heavy scans. See the [100 KB and 200 KB guide](/blog/compress-pdf-to-100kb-or-200kb) for strict upload targets.`
  },
  {
    slug: "best-free-pdf-editor",
    title: "How to Choose a Free PDF Editor for Everyday Tasks",
    excerpt: "Compare annotation, page management, privacy and editing limitations before choosing a PDF editor.",
    category: "productivity",
    tags: ["pdf editor", "free", "adobe alternative"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-04-12",
    updatedAt: "2026-12-01",
    content: `A PDF editor is useful only when it supports the kind of change you need. Adding a signature or comment is different from rewriting the original text, and neither is the same as permanently removing confidential information.

## Choose the right workflow

- To add a date, note, image, highlight or drawn signature, open [Edit PDF](/edit-pdf).
- To change the order of pages, use [Rearrange Pages](/rearrange-pdf-pages).
- To change the original wording of a paragraph, edit the source document if you have it. Otherwise try [PDF to Word](/pdf-to-word), then review the reconstructed text and tables.
- To remove sensitive information, use a dedicated redaction process rather than covering text with a white shape.

## Example: update a completed application

Keep a copy of the original application. Open the editor, navigate to the page requiring a date, add a text object, and adjust its position and size. Add a visual signature only if the receiving organization accepts it. Export a new PDF and inspect the placement at normal viewing size.

## What to check before choosing an editor

Check whether processing happens on your device, whether an account is mandatory, whether the exported file has branding, and whether the software can actually perform your required edits. LazyPDF's editor supports adding and manipulating objects; it does not directly rewrite existing embedded PDF text. Office-to-PDF conversions use a separate server-assisted service.

## Before sending the result

Verify page count, legibility, form behavior and any required signatures in a separate PDF viewer. Some edits can invalidate digital signatures. Keep the original file so you can recover if the edited copy is not accepted.`
  },
  {
    slug: "protect-pdf-online-security-guide",
    title: "How to Password-Protect a PDF: A Practical Security Guide",
    excerpt: "Understand opening passwords, document permissions and how to verify an encrypted PDF before sharing.",
    category: "security",
    tags: ["protect pdf", "password", "privacy"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-03-22",
    updatedAt: "2026-12-01",
    content: `A password-protected PDF can limit who opens the document, but it does not replace secure storage or careful sharing. Encrypt only the copy you intend to send and retain an original in a secure location.

## Protect a document with an opening password

1. Open [Protect PDF](/protect-pdf) and select a readable PDF.
2. Choose a strong, unique password, preferably a long randomly generated password or passphrase.
3. Run the protection operation and download the encrypted copy.
4. Close the document and open the downloaded copy in another PDF viewer. Verify that opening requires the password and that all pages render once unlocked.

## Opening passwords versus permissions

An opening password encrypts access to a document. Restrictions on printing or copying are a separate feature and may not be enforced consistently by all viewers. Do not rely on permissions alone to protect confidential data.

## Share the password separately

For example, send an encrypted invoice as an email attachment and communicate its password using an agreed separate channel. Confirm the recipient's identity first. Avoid using a predictable password such as a birthday or invoice number.

## If a recipient cannot open the PDF

Check the password carefully, including capitalization, and try a current PDF viewer. If the original is available, create another protected copy rather than attempting to bypass an unknown password. For documents you own or are authorized to modify, [Unlock PDF](/unlock-pdf) can remove a known password.

Protect PDF processes the selected document locally. Review our [privacy policy](/privacy-policy) for how other tools handle files. Encryption cannot prevent an authorized recipient from photographing or redistributing information.`
  },

  // --- 16 PREVIOUSLY GENERATED ARTICLES ---
  {
    slug: "how-to-convert-jpg-images-to-pdf",
    title: "How to Convert JPG Images to PDF Online",
    excerpt: "Combine receipt photos and scanned pages into an ordered PDF, with tips for readable output.",
    category: "tutorials",
    tags: ["jpg to pdf", "convert images", "images to pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-01",
    updatedAt: "2026-12-01",
    content: `A single PDF is easier to submit than a collection of image attachments. The order and quality of your photos matter more than the conversion itself.

## Prepare your images

Photograph each page in good light, without shadows or cropped corners. Rotate sideways photos before conversion, and give them names that indicate the intended order, such as receipt-01.jpg and receipt-02.jpg. Use the original images rather than compressed messaging-app copies when small text must remain readable.

## Convert the images

1. Open [JPG to PDF](/jpg-to-pdf).
2. Select the JPG files you want to include.
3. Arrange the images in the intended reading order.
4. Generate the PDF and download the result.

For PNG source images, use [PNG to PDF](/png-to-pdf). The conversion runs locally in your browser.

## Example: expense reimbursement

For a three-receipt claim, put the oldest receipt first if the form requires chronological order. After converting, check that the PDF has three pages and that the merchant name, date, amount and currency can be read. If a company requires a cover sheet, create it separately and combine it using [Merge PDF](/merge-pdf).

## Reduce the size only when necessary

If an upload portal rejects the file because of size, try [Compress PDF](/compress-pdf) and inspect the result. Strong image compression can blur fine print. A photo-based PDF is not automatically searchable: use [OCR PDF](/ocr-pdf) if you need selectable text, and check recognition errors before relying on it.`
  },
  {
    slug: "how-to-convert-pdf-to-word",
    title: "How to Convert PDF to Word: Editable Text or Visual Layout",
    excerpt: "Choose between editable text and tables or a visual DOCX, and understand the limits of PDF-to-Word conversion.",
    category: "tutorials",
    tags: ["pdf to word", "convert pdf", "editing"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-02",
    updatedAt: "2026-12-01",
    content: `A PDF describes how pages look. It often does not contain the original Word paragraphs, tables, fonts or editing structure. Converting to DOCX is therefore a reconstruction, not a recovery of the original file.

## Choose a conversion mode

Open [PDF to Word](/pdf-to-word) and select a readable PDF. Choose the mode based on what you need:

- Editable document and tables: uses selectable PDF text and coordinates to infer paragraphs and aligned tables. You can edit the resulting text, but columns, fonts and complex layouts may change.
- Preserve appearance: places rendered page images in a Word document. The pages look closer to the PDF, but the text within those images is not editable.

Export the DOCX and open it in Word or a compatible document editor.

## Example: reuse a report table

For a report with selectable text, use editable mode. Check the reading order of headings and paragraphs, then compare each table's row labels, column values and totals with the original. If the document contains merged cells or multiple columns, correct the reconstructed structure manually.

## What if the source is a scan?

Try selecting a sentence in the PDF viewer. If there is no selectable text, run [OCR PDF](/ocr-pdf) first to recognize text. OCR can misread names, numbers and unusual fonts. Use visual mode if appearance is more important than editing.

## Check your result

Keep the source PDF, verify page order, compare text and tables, and check whether important images or formatting are missing. No mode guarantees exact reconstruction. If the original Word file is available, edit that instead. LazyPDF's PDF-to-Word workflow runs locally; Word-to-PDF is a separate server-assisted conversion.`
  },
  {
    slug: "how-to-split-pdf-pages",
    title: "How to Split a PDF or Extract Selected Pages",
    excerpt: "Select individual pages or ranges, choose the right output, and check the resulting PDF before sharing.",
    category: "tutorials",
    tags: ["split pdf", "extract pages", "organize"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-03",
    updatedAt: "2026-12-01",
    content: `Splitting a PDF is useful when you need only part of a document, when a portal accepts separate attachments, or when a report contains pages meant for different readers.

## Extract or split your document

1. Open [Split PDF](/split-pdf) and choose your source file.
2. Select individual pages or inclusive ranges.
3. Decide whether you want one combined PDF of the selected pages or separate PDFs for multiple ranges.
4. Run the operation and download the result. Multiple separate files may be delivered in a ZIP archive.

Page numbers refer to the order in the file, not necessarily the printed numbers on the page. A cover sheet can make printed page 1 correspond to PDF page 2.

## Example: submit only required certificates

Suppose a ten-page application contains certificates on pages 3 and 7–8. Select those pages and export one PDF if the recipient expects one attachment. Open the result and check that all three required pages are present in the correct order. If the recipient wants individual attachments, export separate ranges instead.

## Which tool should you use?

[Extract Pages](/extract-pdf-pages) is useful when creating a new file from a subset. [Delete Pages](/delete-pdf-pages) is useful when you want to retain most of the original. [Rearrange Pages](/rearrange-pdf-pages) changes the reading order.

Splitting is local processing, but does not automatically sanitize metadata or certify a document as safe to share. Keep the original, check the exported file's page count and content, and verify links or signatures if the document relies on them.`
  },
  {
    slug: "what-is-ocr-how-does-it-work",
    title: "What Is OCR? Making Scanned PDFs Searchable",
    excerpt: "Learn when to use OCR, how to choose an output, and how to check recognized text for mistakes.",
    category: "pdf-tips",
    tags: ["ocr", "scanned pdf", "extract text"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-04",
    updatedAt: "2026-12-01",
    content: `Optical character recognition (OCR) identifies letters and numbers in images. A PDF made from scanned paper often contains only page images, so selecting or searching text may not work. OCR creates recognized text that can be exported or added to a searchable copy.

## Check whether OCR is needed

Open the source in a PDF viewer and try selecting a word or searching for a distinctive name. If the text is already selectable, [Extract Text](/extract-text-from-pdf) may be sufficient. OCR is most useful when pages contain images of text instead.

## Recognize a scanned document

1. Open [OCR PDF](/ocr-pdf) and select your scanned PDF.
2. Choose the available recognition language that best matches the document.
3. Choose text output or searchable PDF, depending on whether you need to reuse the text or retain the visible pages.
4. Run recognition and review the downloaded output.

## Example: a scanned invoice

A clear invoice scan may allow you to search an invoice number in a searchable PDF. Compare the recognized date, invoice number, tax and total with the image. A single misrecognized digit can make the extracted value unusable for accounting.

## Improve recognition quality

Use upright, sharp scans with strong contrast and no cut-off text. Avoid heavy compression before OCR. Handwriting, decorative fonts, mixed languages and poor scans may produce errors. Browser recognition can take longer for large files because the language models and processing run on the device.

A searchable PDF is not necessarily a fully accessible, correctly tagged PDF. OCR can change or omit interactive features, and its output should not be treated as verified transcription.`
  },
  {
    slug: "convert-word-to-pdf-formatting",
    title: "How to Convert DOCX to PDF Without Losing Your Layout",
    excerpt: "Convert Word DOCX files to PDF and check fonts, tables and page breaks. Learn what to do when formatting shifts or a document is too large.",
    category: "tutorials",
    tags: ["word to pdf", "convert", "formatting"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-05",
    updatedAt: "2026-12-01",
    content: `A DOCX file can look different on another computer if fonts or layout settings change. PDF is useful for sharing a fixed-page copy of a finished document.

## Convert DOCX to PDF online

1. Open [Word to PDF](/word-to-pdf) and choose a DOCX document up to 4 MB.
2. Start conversion. The selected file is sent to our conversion service.
3. Preview the resulting PDF and compare page breaks, tables, fonts and images with the original.
4. Download the PDF when satisfied. Keep the DOCX for future editing.

## What if the formatting changes?

Use common fonts, check margins and page size, and simplify floating images or complex fields. Missing fonts and advanced Word features can change the result. For confidential files or files exceeding the service limit, use the PDF export feature in your installed word processor instead.

## Reduce the size after conversion

If an application or email has a size limit, open [Compress PDF](/compress-pdf), choose a target such as 200 KB, 500 KB or 1 MB, and check the actual output. Keep searchable text enabled where it matters, especially for resumes.

## Can I convert a DOC file?

This online converter supports DOCX. Save older DOC documents as DOCX in a compatible word processor first.`
  },
  {
    slug: "pdf-vs-word-which-format-to-use",
    title: "PDF vs. Word: Which File Format Should You Use?",
    excerpt: "Choose an editable document or a fixed-layout PDF based on collaboration, printing and submission requirements.",
    category: "productivity",
    tags: ["pdf vs word", "file formats", "best practices"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-06",
    updatedAt: "2026-12-01",
    content: `Word documents and PDFs solve different problems. A Word document is convenient while text and structure are changing. A PDF is usually more suitable when the layout is ready to share or print.

## When to use Word

Use DOCX when colleagues need to edit paragraphs, revise tables or add tracked changes. Keep the editable source as the master file, and export a new PDF when the next revision is approved.

## When to use PDF

Use PDF for a finalized report, a form accepted by an upload portal, an invoice or a print-ready document. Fonts and pagination can still vary in some viewers, and a PDF is not automatically inaccessible to editing or copying.

## Example: preparing a resume

Maintain your resume as a DOCX with readable heading styles. If an employer requests PDF, export the final version and check page breaks, links and selectable text. If the employer requests DOCX, send that format instead. A scanned image PDF may be harder for automated systems to read.

## Conversion considerations

[Word to PDF](/word-to-pdf) accepts DOCX up to 4 MB and uses a server-assisted conversion service. [PDF to Word](/pdf-to-word) runs locally and can infer editable paragraphs and tables or produce page images in a Word file. Neither conversion guarantees an exact round trip.

If you have confidential source material, follow your organization's rules about external services. Retain both the editable source and the submitted final copy, and review the file after every conversion.`
  },
  {
    slug: "how-to-organize-reorder-pdf-pages",
    title: "How to Reorder and Organize PDF Pages",
    excerpt: "Correct a document's page sequence and choose the appropriate page-management tool.",
    category: "tutorials",
    tags: ["organize pdf", "reorder", "delete pages"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-07",
    updatedAt: "2026-12-01",
    content: `A scanned report may contain pages in the wrong order, duplicates or missing sections. Before rearranging, compare the existing sequence against the document's intended structure.

## Reorder a PDF

1. Open [Rearrange Pages](/rearrange-pdf-pages) and choose the PDF.
2. Move the page previews into the required sequence.
3. Export a new PDF and open it in a viewer.
4. Check the first page, last page and transitions between sections.

## Example: organize a scanned application

If a four-page application contains a cover, form, identity document and declaration, make sure the cover is first and the declaration follows the required supporting pages. The visible printed numbers may differ from the actual PDF page indices. Verify that no page has been unintentionally omitted.

## Other page-management tasks

Use [Rotate PDF](/rotate-pdf) for sideways pages, [Delete Pages](/delete-pdf-pages) for unwanted duplicates, [Extract Pages](/extract-pdf-pages) to create a smaller subset, or [Merge PDF](/merge-pdf) to combine separate files. These dedicated tools are available without requiring the planned all-in-one organizer.

## What to review before sending

Confirm that page numbers, bookmarks, links and signatures still make sense after the changes. Some interactive navigation or digital signatures may not survive page manipulation. Keep a copy of the original document, and check any submission instructions before removing or duplicating pages.`
  },
  {
    slug: "how-to-remove-password-from-pdf",
    title: "How to Remove a Known PDF Password Online",
    excerpt: "Remove a known PDF password in your browser using LazyPDF. Learn how to unlock an authorized document and save a separate unencrypted copy.",
    category: "security",
    tags: ["unlock pdf", "remove password", "encryption"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-08",
    updatedAt: "2026-12-01",
    content: `If you know the opening password for a PDF that you are authorized to modify, you can create a copy that no longer asks for that password.

## Use a PDF password remover

1. Open [Unlock PDF](/unlock-pdf) and choose the encrypted PDF.
2. Enter its current password.
3. Start the unlock operation and save the resulting PDF.
4. Reopen it to confirm it no longer prompts for the password and the content is readable.

The selected PDF and password are processed in your browser. This is not a password recovery or cracking tool; if you do not know the password, contact the document owner.

## Keep sensitive documents secure

An unencrypted copy no longer has the protection of the opening password. Store it securely and avoid sharing financial or personal information with unauthorized recipients. Keep the original encrypted PDF if needed.

If you need to add a new opening password, use [Protect PDF](/protect-pdf). Rewriting a signed PDF may invalidate its digital signature, so preserve the original signed file.`
  },
  {
    slug: "convert-excel-to-pdf-guide",
    title: "How to Convert Excel to PDF Without Cutting Off Columns",
    excerpt: "Use print layout, orientation and fit settings to export a readable spreadsheet report.",
    category: "tutorials",
    tags: ["excel to pdf", "spreadsheets", "convert"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-09",
    updatedAt: "2026-12-01",
    content: `A worksheet can be much wider than a printed page. Before exporting, decide whether the reader should see an entire table across the page or whether a large sheet should be divided into several readable pages.

## Prepare the workbook

Check sheet names, remove irrelevant blank rows and columns from the print area, and review formulas and values in your spreadsheet application. Save a copy of the workbook. The LazyPDF [Excel to PDF](/excel-to-pdf) tool accepts XLS and XLSX files up to 4 MB using server-assisted conversion.

## Select a print layout

- Fit to width keeps related columns together while allowing the sheet to continue vertically.
- Fit to page can be useful for small tables but may make a large worksheet unreadable.
- Original print settings are appropriate when you have already configured page breaks and print areas in the workbook.

Choose a suitable paper size and portrait or landscape orientation, convert, then open the exported PDF.

## Example: monthly expense report

For a report with twelve columns, try landscape and fit to width. Inspect the first and last column, totals, headings and final page. If text becomes too small, use larger paper or divide the workbook into logical printable sections before converting again.

## What PDF does not preserve

PDF is a static document. Formulas are not editable, filters and interactive spreadsheet controls may not behave as in Excel, and unavailable fonts may be substituted. Retain the workbook for future updates. The selected workbook is sent to the conversion service; use a trusted offline spreadsheet export instead if your organization prohibits uploading it.`
  },
  {
    slug: "how-to-watermark-pdf",
    title: "How to Add a Text Watermark to a PDF",
    excerpt: "Add a clear draft or internal-use watermark while keeping the document readable.",
    category: "security",
    tags: ["watermark pdf", "branding", "protect"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-10",
    updatedAt: "2026-12-01",
    content: `A watermark can communicate a document's status, such as DRAFT, INTERNAL or SAMPLE. It is a visual label rather than access control.

## Add a text watermark

1. Open [Add Watermark](/add-watermark-to-pdf) and select a PDF.
2. Enter the text you want to place across the pages.
3. Adjust the available opacity setting so the mark remains visible without obscuring important information.
4. Generate and download the watermarked PDF.

The tool overlays diagonal text on each page and processes the document locally.

## Example: review a draft proposal

Use DRAFT as the watermark while colleagues are reviewing the document. Inspect a page with a dense table and a page with a large photograph: a mark that looks reasonable on a blank page may obscure numbers or blend into a dark image. Adjust its opacity and create another copy if necessary.

## Avoid common mistakes

Do not use a watermark to hide personal data, since underlying text may remain accessible. For sensitive material use a suitable redaction process and independently verify that the data has been removed. Do not assume an INTERNAL label prevents copying or sharing. If opening access must be restricted, consider [Protect PDF](/protect-pdf) and a secure distribution channel.

Keep an unwatermarked original, especially if you expect to issue a final version later. Review all pages and confirm the mark does not invalidate a signature or interfere with required form fields.`
  },
  {
    slug: "how-to-convert-pdf-to-powerpoint",
    title: "How to Convert a PDF into PowerPoint Slides",
    excerpt: "Turn PDF pages into proportional image slides and understand what remains editable.",
    category: "tutorials",
    tags: ["pdf to ppt", "powerpoint", "presentations"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-11",
    updatedAt: "2026-12-01",
    content: `When you receive presentation material as a PDF, converting it into PowerPoint can be helpful for presenting or inserting pages into another deck. It does not necessarily recreate the original PowerPoint objects.

## Convert the presentation

1. Open [PDF to PowerPoint](/pdf-to-powerpoint) and select the PDF.
2. Generate the PPTX file.
3. Open the downloaded file in PowerPoint or a compatible presentation editor.
4. Check the slide count, page proportions and legibility.

LazyPDF renders each PDF page as an image slide without stretching its original proportions. A portrait page in a landscape presentation may have surrounding blank space.

## Example: present a PDF report

If a five-page report needs to be shown during a meeting, convert it and verify the five slides in presentation mode. Small text designed for reading on paper may be difficult to see from a projector. Create separate summary slides with larger text instead of enlarging a dense page until it is cropped.

## Can I edit the individual elements?

You can use PowerPoint to move or resize the image slide content and add new objects, but original text boxes, charts, animations and tables are not reconstructed as editable elements. If you have the source PPTX, edit that file instead.

The reverse operation, [PowerPoint to PDF](/powerpoint-to-pdf), uses server-assisted conversion. Check fonts, slide layout and content before sharing. Keep the source PDF and the edited presentation separately.`
  },
  {
    slug: "student-pdf-workflows-college",
    title: "The Ultimate PDF Workflow for College Students",
    excerpt: "From combining lecture notes to shrinking heavy textbook files, here are the free PDF tricks every student needs.",
    category: "productivity",
    tags: ["students", "study tips", "workflow"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-12",
    updatedAt: "2026-12-16",
    content: `College applications often require an application, marksheet, receipt and declaration. Start with the receiving college's exact instructions: some portals need one PDF, while others require separate files.

## Prepare a submission folder

Keep untouched originals and make working copies with names such as 01-application.pdf, 02-marksheet.pdf and 03-receipt.pdf. Never change grades, seals or certificate details. Photograph paper documents in even light, including all corners, and use [JPG to PDF](/jpg-to-pdf) to combine photos in the required order.

## Practice without personal data

Download our [three-page practice PDF](/samples/mixed-orientation.pdf). Its second page is sideways. Use [Organize PDF](/organize-pdf) to correct that page, then [Split PDF](/split-pdf) to extract page 3. Combine the resulting files in their original order using [Merge PDF](/merge-pdf). Reopen the export; the expected printed identifiers are 1, 2 and 3.

## Meet the upload limit

Check the exact byte limit for each attachment. Try [Compress PDF](/compress-pdf) with searchable text preserved first. For scanned pages, stronger image compression may help, but inspect small numbers, seals and photographs. Read our [file-size guide](/blog/compress-pdf-to-100kb-or-200kb) for specific targets.

## Before submitting

Verify each required page, orientation, filename and size. Check candidate details against official originals. Keep the submitted version separately. If the receiving institution requires a digitally signed original, ask before modifying it. Do not put private student records on public sharing links.`
  },
  {
    slug: "how-to-extract-images-from-pdf",
    title: "How to Extract Embedded Images from a PDF",
    excerpt: "Choose embedded image extraction or page rendering depending on the image you need.",
    category: "tutorials",
    tags: ["pdf to jpg", "extract images", "images"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-13",
    updatedAt: "2026-12-01",
    content: `PDF pages can contain photographs, raster logos, vector artwork, text and several overlapping image layers. Extracting an embedded picture is different from taking a screenshot of the full page.

## Extract the embedded pictures

Open [Extract Images](/extract-images-from-pdf), select your PDF, and run the extraction. Supported embedded raster pictures are exported as PNG files in a ZIP archive. Unzip the result and review which images were recovered.

## Example: reuse a product photograph

If you have permission to reuse a photo from a brochure, extraction may return the picture without surrounding headings and captions. Check its dimensions and appearance before placing it into a new document. An embedded image is not necessarily the original high-resolution camera file; the PDF creator may have resized or compressed it.

## When a full page image is better

Vector charts, drawn shapes or text may not exist as separate embedded raster images. For a picture of the entire visible page, use [PDF to PNG](/pdf-to-png) or [PDF to JPG](/pdf-to-jpg) and select the relevant pages. Cropping a rendered page can preserve the visible combination of text and graphics, though it is not equivalent to recovering original artwork.

Some embedded formats, masks and composite images may not extract as expected. Keep the PDF, inspect each exported image and respect the copyright and confidentiality of material you reuse. The extraction workflow runs locally in your browser.`
  },
  {
    slug: "pdf-security-for-small-business",
    title: "PDF Management and Security for Small Businesses",
    excerpt: "How to handle invoices, contracts, and employee data securely without paying for expensive enterprise software.",
    category: "security",
    tags: ["small business", "invoices", "security"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-14",
    updatedAt: "2026-12-16",
    content: `Invoices and employee documents can contain confidential information. Before selecting any PDF tool, decide who needs access and whether your company's rules permit the processing method.

## Match the protection to the risk

| Goal | Approach | Limitation |
| --- | --- | --- |
| Limit opening access | Opening password | Recipients can share the password |
| Identify a recipient | Visible watermark | Does not prevent screenshots |
| Remove confidential text | Verified redaction | Covering text is insufficient |
| Deliver a completed form | Flatten fields | Not encryption |

Use [Protect PDF](/protect-pdf) for an opening password, and reopen the output in another reader to check it. Send the password separately through an agreed channel.

## Example: sharing an invoice

Save a working copy, retain only necessary pages, and confirm whether the recipient needs bank or tax details. If confidential information must be removed, follow an approved redaction process and verify it is not recoverable from text, annotations or metadata. Do not treat a black rectangle as redaction.

## Check document processing

LazyPDF is local-first, but Office-to-PDF operations use a server. Read the tool notice and [privacy policy](/privacy-policy). Our [local-processing guide](/blog/why-browser-based-pdf-tools-are-safer) explains a practice network inspection. Local processing is not a substitute for a company's data security policy.

Before sending, confirm recipient identity and permissions, inspect the exported document and retain the original securely. Rewriting digitally signed files may invalidate signatures.`
  },
  {
    slug: "how-to-rotate-pdf-pages-permanently",
    title: "How to Rotate PDF Pages Permanently Online for Free",
    excerpt: "Fix sideways or upside-down PDF scans by saving a permanent page rotation. Learn the difference between rotating the view and saving a corrected PDF.",
    category: "tutorials",
    tags: ["rotate pdf", "fix scans", "formatting"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-15",
    updatedAt: "2026-12-16",
    content: `If a PDF opens sideways, rotating the view in a reader may only change how it appears on your screen. To share a corrected document, save the page rotation in a new PDF.

## How to rotate a PDF online

1. Open [Rotate PDF](/rotate-pdf) and select the original PDF.
2. Choose 90 degrees for a quarter-turn, 180 degrees for an upside-down page or 270 degrees for the opposite quarter-turn.
3. Preview the result and save the rotated PDF.
4. Reopen the downloaded file to make sure pages display in the expected orientation.

## Will rotation affect quality?

Page rotation normally changes the PDF page orientation without converting the content into screenshots. Check that text remains selectable and the page size looks correct. Rewriting a PDF can invalidate digital signatures, so keep signed originals.

## What if only one page is sideways?

If you need to correct individual pages, open the [PDF editor](/edit-pdf) and use its page rotation controls, or separate the affected page with [Split PDF](/split-pdf), rotate it and combine the pages in the correct order using [Merge PDF](/merge-pdf).

## Rotation versus scanning again

A 90-degree rotation fixes a sideways scan. It does not straighten a skewed scan or recover missing content. For a scan that needs searchable text, use [OCR PDF](/ocr-pdf) after correcting its orientation.

## Practice: fix just one sideways page

Download the [three-page practice PDF](/samples/mixed-orientation.pdf). Page 2 has a deliberate clockwise quarter-turn. Open [Organize PDF](/organize-pdf), rotate only page 2 in the opposite direction until TOP reads normally, and export. Reopen in another viewer. The expected checks are three pages in order 1, 2, 3, all TOP labels upright, and the original text still selectable. This is a known-answer exercise, not a measured performance claim.`
  },
  {
    slug: "why-browser-based-pdf-tools-are-safer",
    title: "Browser-Based PDF Tools: What Local Processing Means for Privacy",
    excerpt: "Understand local document processing, server-assisted exceptions and practical privacy checks.",
    category: "security",
    tags: ["privacy", "webassembly", "security"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-16",
    updatedAt: "2026-12-16",
    content: `A browser-based tool can either process a file on your device or send it to a remote service. The fact that a tool opens in a browser does not tell you which approach it uses.

## How local processing works

For local operations, the browser reads a selected file into memory, performs the operation using JavaScript or WebAssembly, and creates a downloadable result. This can avoid transferring the document itself to a conversion server. Performance depends on the device, available memory and document complexity.

## Which LazyPDF operations are local?

Tools such as [Merge PDF](/merge-pdf), [Split PDF](/split-pdf) and [PDF to Word](/pdf-to-word) are designed for local document processing. Word, Excel and PowerPoint to PDF use a conversion service, so the selected Office file is transmitted for processing. Editor drafts can also remain in local browser storage.

## Check privacy before processing files

Read the tool's processing notice and the [privacy policy](/privacy-policy). Avoid using untrusted extensions, shared devices or software disallowed by your organization. Optional analytics are separate from document processing and can be controlled using Privacy choices in the footer.

Local processing can reduce exposure but does not guarantee absolute security. Protect your device, verify downloaded files and use a secure sharing method afterward.

## Inspect a practice request in your browser

Download the [synthetic PDF](/samples/mixed-orientation.pdf). In a desktop browser open a local-processing tool, let its assets load, open developer tools and select Network. Clear the list, choose the practice file and run the operation. Examine outgoing request methods, sizes and available payloads. Analytics and library requests may appear even when document bytes stay local. One inspection is not a complete security audit; do not test with confidential data.`
  },

  // --- 20 ARTICLES (BATCH 2) ---
  {
    slug: "how-to-sign-pdf-online-securely",
    title: "How to Add a Visual Signature to a PDF",
    excerpt: "Understand typed and drawn signatures, their limitations, and how to review the signed copy.",
    category: "security",
    tags: ["sign pdf", "e-signature", "contracts"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-17",
    updatedAt: "2026-12-01",
    content: `Adding a visual signature to a PDF may be sufficient for an informal approval or a form whose recipient accepts it. A visual signature is not the same as a cryptographic digital signature that can verify identity and document integrity.

## Add your signature

Open [Sign PDF](/sign-pdf), select the document and use the typed-signature option for the first page. If you need a signature on a different page or need to adjust its placement, use [Edit PDF](/edit-pdf) to add and position a visual signature object. Export a new copy.

## Example: sign a simple authorization form

Check that you are using the correct version of the form and that required fields have been completed. Put the signature in the designated area, verify that it does not cover a date or other required information, then open the exported PDF in a separate viewer.

## When you need something stronger

Ask the recipient whether a typed or drawn visual signature is accepted. Some organizations require a certificate-based signature, identity verification or an approved electronic-signature platform. LazyPDF's visual signing workflow does not provide those assurances. Editing a PDF may also invalidate a pre-existing cryptographic signature.

Keep your unsigned original and store the completed copy securely. Only sign on your own behalf or with proper authorization. The local signing workflow does not require uploading the document to a conversion service.`
  },
  {
    slug: "how-to-add-page-numbers-to-pdf",
    title: "How to Add Page Numbers to a PDF Document",
    excerpt: "Make your reports professional by batch-adding page numbers to your headers or footers in seconds.",
    category: "tutorials",
    tags: ["page numbers", "formatting", "edit pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-18",
    updatedAt: "2026-12-16",
    content: `Page numbers make reports easier to reference. Adding printed numbers is different from changing the internal page labels shown in a reader.

## Plan the numbering

Decide whether the cover counts as page 1, whether the document already has printed numbers, and what the receiving organization requires. Avoid adding a second set of numbers.

## Add visible numbering

Open [Add Page Numbers](/add-page-numbers-to-pdf), select the PDF and choose available position and numbering settings. Leave enough margin to avoid covering notes or signatures. Preview, export and reopen the result.

## Try an original sample

Download the [three-page practice file](/samples/mixed-orientation.pdf), correct page 2 using [Organize PDF](/organize-pdf), then add numbers. The printed identifiers should still be readable. For a three-page file starting at 1, the expected sequence is 1, 2, 3. Inspect the actual output; this is a practice exercise, not a reported benchmark.

If the tool cannot exclude a cover, separate the cover with [Split PDF](/split-pdf), number the remaining pages using the needed start setting if available, and join the cover back with [Merge PDF](/merge-pdf). Check the sequence again. Rewriting can affect bookmarks and digital signatures. For academic reports with multiple numbering styles, prefer the original source document.`
  },
  {
    slug: "what-is-pdf-a-archiving",
    title: "What Is PDF/A? A Practical Guide to Long-Term Document Archiving",
    excerpt: "Understand archival PDF profiles, their limitations and why validation matters.",
    category: "pdf-tips",
    tags: ["pdf/a", "archiving", "compliance"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-19",
    updatedAt: "2026-12-01",
    content: `PDF/A is a family of ISO-standardized PDF profiles intended to support long-term preservation. Unlike ordinary PDF, archival profiles impose requirements on fonts, color information, encryption and other features. Different versions and conformance levels have different requirements.

## When you may need PDF/A

An archive, court, library or records-management system may specify a particular PDF/A profile. Ask which version and conformance level is required before preparing the document. A file that opens in a PDF viewer is not necessarily a valid archival PDF.

## Prepare and validate your document

Keep the original editable file and export through software that explicitly supports the required PDF/A profile. Check the page count, embedded fonts, visual appearance and text accessibility as required. Use an appropriate PDF/A validator to check conformance before depositing the file.

## What LazyPDF currently supports

LazyPDF's dedicated PDF/A conversion tool is planned, not available. [Word to PDF](/word-to-pdf) and other standard PDF exports are not guarantees of PDF/A conformance. For a mandatory archival submission, use an approved converter and validator rather than renaming a regular PDF or assuming that flattening creates an archival file.

PDF/A conformance does not by itself establish legal compliance, authenticity, or an organization's retention requirements.`
  },
  {
    slug: "how-to-flatten-a-pdf",
    title: "How to Flatten a PDF Online: Forms and Annotations",
    excerpt: "Flatten PDF form fields or create an image-based PDF copy. Learn when to flatten a document, what stays searchable and what can still be edited.",
    category: "security",
    tags: ["flatten pdf", "security", "forms"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-20",
    updatedAt: "2026-12-16",
    content: `Flattening a PDF can make completed form fields part of the visible page rather than leaving them interactive. It is useful when sending a completed application, but it is not encryption or a guarantee that nobody can edit the file.

## How to flatten a PDF online

1. Open [Flatten PDF](/flatten-pdf) and choose your saved document. Read the page and field count.
2. For a form with answers, choose **Flatten form fields**. If the tool reports no interactive fields, a scan or previously flattened form may already be static.
3. Choose **Flatten entire PDF** only when an image copy is acceptable. This removes the original text layer, links and interactive fields and can increase file size.
4. Choose **Flatten PDF**, download the result and reopen it. Check every field, including checkboxes and long addresses. Press Tab to see whether the old fields still take focus.

## A worked example for an application form

Your two-page application contains three text boxes and a checkbox. The receiving office wants a static form but also needs to search for your application number. Use form-field flattening first. Compare the four answers with the editable original and search for the number in the saved copy. If a value is missing, return to the original and export from the program you filled it in with.

Keep digitally signed originals. Flattening can invalidate signatures, and dynamic XFA forms need a compatible application.

## Is flattening the same as password protection?

No. Flattening changes document structure. A PDF editor may still alter the result, and someone who can view it may take a screenshot. Use [Protect PDF](/protect-pdf) if you need an opening password. Do not use flattening as a substitute for redaction of confidential information.

## Will text still be searchable?

Form-only flattening can retain existing page text. Image-based flattening does not retain searchable text, links or interactive fields. If you need searchable scans, consider [OCR PDF](/ocr-pdf). Any rewrite may invalidate a digital signature; keep the signed original.

## When should you flatten a PDF?

Flatten a completed form when the recipient requests a static copy. Avoid flattening if they need to fill the form, access its original interactive elements or verify a digital signature. If the main issue is a file-size limit, try [Compress PDF](/compress-pdf) instead.

## Try an editable practice form

Download the [synthetic practice application](/samples/practice-form.pdf). It contains one standard text field with default value Sample Student and a separate static reference DEMO-2026-001. In a form-capable viewer change the value to Practice Applicant and save a copy. Apply form-field flattening, reopen the output and try editing the field. The expected result is a visible answer that is no longer interactive, with the static reference searchable. Image-based flattening will not retain the original searchable layer. No live conversion measurement is claimed here.`
  },
  {
    slug: "how-to-crop-pdf-pages",
    title: "How to Crop PDF Pages Easily",
    excerpt: "Remove large white margins, printer marks, and unnecessary white space from your documents.",
    category: "tutorials",
    tags: ["crop pdf", "margins", "formatting"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-21",
    updatedAt: "2026-12-16",
    content: `Cropping changes the visible part of a PDF page. It can remove distracting margins or make a worksheet easier to read on a small screen, but it is not secure redaction.

## Trim margins carefully

Save an untouched copy and open [Crop PDF](/crop-pdf). Select conservative margins and inspect the previews. If one margin setting applies to every page, take special care with mixed page sizes. Export and reopen the result to check headings, footers and page numbers.

## Practice on an original sample

Use the [three-page practice PDF](/samples/mixed-orientation.pdf). Its TOP and BOTTOM markers make an overly aggressive crop easy to notice. Correct the sideways second page with [Organize PDF](/organize-pdf) before experimenting. Compare both versions at the same zoom. If a marker disappears, return to the original and reduce the crop.

## Cropping versus resizing and redaction

Cropping does not necessarily shrink the file; underlying content can remain. Resizing changes page dimensions or scales content. Secure redaction requires removal of underlying confidential data, not hiding it outside the page boundary.

For file size use [Compress PDF](/compress-pdf). For printed documents, check paper size and print preview: changing the visible page box can affect scaling.`
  },
  {
    slug: "how-to-convert-pdf-to-excel-extract-tables",
    title: "How to Convert PDF to Excel and Check Extracted Tables",
    excerpt: "Extract selectable PDF text into inferred spreadsheet rows and columns, then validate the results.",
    category: "tutorials",
    tags: ["pdf to excel", "spreadsheets", "data extraction"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-22",
    updatedAt: "2026-12-16",
    content: `A PDF table may look like a spreadsheet but often contains only positioned text. Its original formulas, cell types and merged-cell structure may be absent. Conversion reconstructs a practical starting point, not the original workbook.

## Convert a table

1. Check that you can select text in the PDF viewer.
2. Open [PDF to Excel](/pdf-to-excel) and select the document.
3. Review the inferred rows and columns in the preview.
4. Export the XLSX file and inspect the worksheets in a spreadsheet application.

LazyPDF infers rows and columns from text positions and creates a worksheet per PDF page. Scanned pages require OCR before text extraction.

## Example: a statement with three columns

Suppose a report contains Date, Description and Amount. Compare the extracted headers against the source. Check whether long descriptions wrap into another row, negative amounts retain their sign and decimal points appear correctly. Verify totals with a new spreadsheet formula instead of assuming a printed total is a recovered formula.

## Handle complex tables

Multiple tables on the same page, merged cells and inconsistent column spacing may need manual correction. If the source is scanned, use [OCR PDF](/ocr-pdf), then compare the recognized text with the original image. Do not use unverified extracted numbers for tax filings, payments or other consequential decisions.

Keep the source document and use the original spreadsheet when it is available. The PDF-to-Excel tool runs locally; [Excel to PDF](/excel-to-pdf) is a separate server-assisted workflow.

## Check a known-answer table

Download the [synthetic expense table](/samples/expense-table.pdf). It has Notebook 120.50, Refund -20.00 and Total 100.50. Convert it and locate both transactions, including the negative sign. Sum the two amounts in a new spreadsheet cell; the expected result is 100.50. Convert text cells to numbers if needed, and do not count the printed total twice. This exercise does not establish accuracy on complex tables.`
  },
  {
    slug: "how-to-redact-sensitive-information-pdf",
    title: "How to Redact Sensitive Information from a PDF",
    excerpt: "Understand the difference between hiding text and removing it, with practical verification steps.",
    category: "security",
    tags: ["redact pdf", "privacy", "security"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-23",
    updatedAt: "2026-12-01",
    content: `A black rectangle drawn over text may look like redaction but still leave the original information searchable or selectable. Redaction should remove the information from the copy you intend to distribute.

## Prepare a separate copy

Identify every occurrence of the sensitive information, including names in headers, repeated account numbers, attachments, comments and metadata. Work on a copy and retain the original in an appropriately protected location.

## Redact and inspect

The [Redact PDF](/redact-pdf) tool rasterizes a selected page and blacks out the specified area; other pages are copied. Select the relevant page and area, export the result, and inspect the file. Repeat for other areas as needed, always checking that the intended redactions remain present.

## Example: share a proof of purchase

If you need to share a receipt without exposing an account number, mark the full number and any related QR code or barcode that contains the same information. Search the exported PDF for the sensitive value, attempt to select text in the area, and inspect the other pages.

## Limits and additional checks

Rasterizing a page can remove its searchability and interactive features. Metadata and information elsewhere in the document may still reveal sensitive information. [Remove Metadata](/remove-pdf-metadata) clears common document properties but is not a complete forensic sanitization process.

For regulated, legal or highly confidential documents, follow your organization's approved redaction and verification procedure. Do not rely solely on visual inspection or a single online tool for irreversible disclosure decisions.`
  },
  {
    slug: "how-to-compare-two-pdf-files",
    title: "How to Compare Two PDF Files for Text Differences",
    excerpt: "Compare extracted text, then manually review layout, images and other changes.",
    category: "productivity",
    tags: ["compare pdf", "revisions", "workflow"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-24",
    updatedAt: "2026-12-01",
    content: `When reviewing revisions, a text comparison can help identify changes in wording, dates, prices and other textual details. It is not a complete substitute for reviewing the actual pages.

## Compare the documents

Open [Compare PDF](/compare-pdf) and select the original and revised files. Run the comparison and inspect the extracted text differences. Download the report if you need a record of the comparison.

## Example: review a revised proposal

If a supplier sends an updated proposal, compare the versions and inspect changed quantities, payment terms and dates. Open both PDFs side by side to confirm that the changes reported by the text comparison occur in the correct context.

## What the comparison may miss

LazyPDF compares extracted text, not a pixel-by-pixel visual overlay. Changes to diagrams, colors, signatures, spacing, annotations or images may not be detected. Text extraction can also report differences caused by reading order rather than a genuine change in wording. Scanned documents may require [OCR PDF](/ocr-pdf) first; OCR errors can create misleading differences.

For consequential documents, retain both originals and perform a complete review, including any non-text features. Do not rely on an automated comparison as proof that a contract or report is unchanged.`
  },
  {
    slug: "why-are-my-pdf-files-so-large",
    title: "Why Are My PDF Files So Large? 3 Common Causes",
    excerpt: "Diagnose bloated documents. Learn what causes massive file sizes and how to fix them.",
    category: "pdf-tips",
    tags: ["file size", "compress pdf", "optimization"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-25",
    updatedAt: "2026-12-16",
    content: `PDF size depends on the contents, not merely page count. A single scanned page can exceed a long text-only report.

## Identify possible causes

| Symptom | Possible cause | First action |
| --- | --- | --- |
| Photos on every page | Large embedded images | Resize source images |
| Scanned paper | High resolution or color scan | Rescan if allowed |
| Many typefaces | Embedded fonts | Simplify and re-export |
| Unneeded pages | Extra content | Remove only optional pages |

These are clues rather than guaranteed diagnoses. Already optimized files may have little room for reduction.

## Start with the least destructive method

Open [Compress PDF](/compress-pdf) and choose the searchable-text mode. Compare actual file sizes. If little changes, the document may already be compact. Image-based compression may reduce size but can remove links and the searchable text layer.

## Calculate your reduction

For example, reducing a hypothetical 800 KB file to 200 KB is a 75% reduction. Subtract output size from input size, divide by input size and multiply by 100. This is arithmetic, not a measured LazyPDF result.

Keep a high-quality master. For resumes and certificates, verify small details and signature requirements. Simplifying the original source often offers more control than rasterizing a finished PDF. See the [100 KB and 200 KB guide](/blog/compress-pdf-to-100kb-or-200kb).`
  },
  {
    slug: "best-pdf-tools-for-teachers-educators",
    title: "The Best Free PDF Tools for Teachers and Educators",
    excerpt: "Simplify your classroom workflow. Prepare worksheets, protect answer keys, and organize lesson plans.",
    category: "productivity",
    tags: ["teachers", "education", "workflow"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-26",
    updatedAt: "2026-12-16",
    content: `A teacher's PDF workflow should make materials easier to distribute without exposing student records.

## Assemble a worksheet pack

Keep editable masters and export the worksheets. Use [Merge PDF](/merge-pdf) to combine instructions, exercises and permitted answer sheets in the intended order. Open the result and check page count, answer space and print margins.

Practice with the [three-page sample](/samples/mixed-orientation.pdf): fix page 2 using [Organize PDF](/organize-pdf), then create a two-page excerpt using [Extract PDF Pages](/extract-pdf-pages). The sample contains no student records.

## Share smaller, readable handouts

Try [Compress PDF](/compress-pdf) using the searchable-text option. Strong image compression can damage small diagram labels or mathematical notation. Print a test page or view it at normal reading size before distributing.

## Support accessibility and privacy

Prefer selectable text and use proper heading styles and alternative text in the source document. [OCR PDF](/ocr-pdf) can recognize scan text but does not automatically create an accessible tagged document. Review recognition errors, especially in formulas and multilingual material.

Keep marksheets and private feedback out of public classroom handouts. Follow school policies on approved software, access and retention, and read the [privacy policy](/privacy-policy) before processing actual student documents.`
  },
  {
    slug: "how-to-fix-a-corrupted-pdf-file",
    title: "How to Fix a Corrupted or Broken PDF File",
    excerpt: "Try these steps to recover a damaged PDF, check interrupted downloads, repair minor structural errors and preserve any readable pages.",
    category: "pdf-tips",
    tags: ["corrupted pdf", "repair", "troubleshooting"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-27",
    updatedAt: "2026-11-29",
    content: `## The source of corruption

PDFs usually break due to interrupted downloads, failing hard drives, or bad email encoding. 

## Attempting a repair

Start by keeping the original and downloading the file again from a trusted source. Try a different up-to-date viewer. If the file opens partly or has a minor structural problem, use [Repair PDF](/repair-pdf) to attempt a local parse and re-save. A repair cannot recreate missing bytes or guarantee that every page will survive.

## Recover readable content

If some pages are readable, try [Extract Pages](/extract-pdf-pages) or [PDF to Word](/pdf-to-word). Editable Word mode requires selectable text; visual mode preserves rendered page images instead. Check the result against any available original. If the file was encrypted, ask the sender for the correct password. Do not open unexpected documents from unknown sources.`
  },
  {
    slug: "how-to-convert-epub-to-pdf",
    title: "How to Convert EPUB Books to PDF",
    excerpt: "Convert supported EPUB chapters to fixed pages, with notes on layout and protected books.",
    category: "tutorials",
    tags: ["epub to pdf", "ebooks", "convert"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-28",
    updatedAt: "2026-12-01",
    content: `EPUB is a reflowable ebook format that adapts to the reader's screen and font settings. PDF fixes content into pages, so page breaks and the reading experience may change during conversion.

## Prepare the ebook

Use a book you own or are authorized to convert. Keep the EPUB file as your original. Encrypted or DRM-protected EPUBs and complex fixed-layout books are not supported by LazyPDF's converter.

## Convert to PDF

Open [EPUB to PDF](/epub-to-pdf) and select a supported EPUB. Inspect the preview to check chapter order, headings and images. Use the available printing or image PDF output option, then open the exported file.

## Example: prepare a chapter for offline reference

Check that the chapter begins at the expected heading, that diagrams are visible and that any tables fit within the printable area. Adjust print settings where appropriate. If you only need part of the exported PDF, [Split PDF](/split-pdf) can extract a range after conversion.

## What may change

EPUB fonts and embedded styles may render differently depending on available resources and browser support. Links, interactive elements and ebook navigation may not carry over. PDF page numbers may not match another edition of the book, so use the citation method required by your institution. Review the result before relying on it.`
  },
  {
    slug: "how-to-convert-pdf-to-text",
    title: "How to Convert PDF to Plain Text (.txt)",
    excerpt: "Strip away all formatting, images, and tables to extract pure text from any document.",
    category: "tutorials",
    tags: ["pdf to text", "extract", "plain text"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-29",
    updatedAt: "2026-12-16",
    content: `Text extraction helps when searching reports, copying notes or preparing data for analysis. A PDF may store words in an order that differs from the visible layout.

## Check the source

Try selecting a sentence in a PDF viewer. If words are selectable, the file likely contains a text layer. If the pages are images, try [OCR PDF](/ocr-pdf) first and review recognition errors.

## Extract and inspect text

Open [Extract Text from PDF](/extract-text-from-pdf), select the file and export the available text. Read it in a plain-text editor. Check line breaks, columns, hyphenated words, headers and footers. Unusual fonts and mathematical notation may not extract cleanly.

## Practice with a known answer

Download the [synthetic expense table](/samples/expense-table.pdf). Search the extracted output for Notebook, Refund, 120.50 and -20.00. The visual columns may not survive as columns in plain text. If you need structured rows and columns, use [PDF to Excel](/pdf-to-excel) and validate the results.

Text extraction cannot recover missing spreadsheet formulas, the original Word layout or descriptions of images. Use [PDF to Word](/pdf-to-word) if an editable document is needed. When quoting, compare extracted words to the original and record the source page.`
  },
  {
    slug: "how-to-convert-html-webpage-to-pdf",
    title: "How to Convert HTML to PDF: Print and Image Options",
    excerpt: "Prepare self-contained HTML, preview its layout and choose a suitable PDF output.",
    category: "tutorials",
    tags: ["html to pdf", "webpage", "convert"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-30",
    updatedAt: "2026-12-01",
    content: `HTML is designed to adapt to screen sizes, while PDF pages have fixed dimensions. Conversion can change line wrapping, page breaks, images and other layout features.

## Prepare the HTML

Save the content you want to convert as an HTML file or prepare an HTML snippet. Where possible, use self-contained content and styles rather than depending on scripts or external resources. LazyPDF blocks external resources and active content in its isolated preview.

## Convert the document

Open [HTML to PDF](/html-to-pdf), provide the HTML, and inspect its preview. You can use browser printing for a PDF that may preserve selectable text, or download an image-based PDF for visual output. Choose print settings such as paper size and orientation when available.

## Example: export a simple receipt

Use an HTML receipt with a clear heading, a table of items and a total. Preview the result and check that the table fits within the page. If the right-hand column is cut off, adjust the layout or paper orientation and try again.

## Limitations

A dynamic dashboard, authenticated webpage or externally hosted stylesheet may not reproduce in the isolated preview. Printing the original webpage directly in the browser may be more appropriate for those cases. Image-based output is not searchable text, and identical layout is not guaranteed. Check the full PDF before sharing it.`
  },
  {
    slug: "how-to-convert-pdf-to-png",
    title: "How to Convert PDF Pages to PNG Images Online",
    excerpt: "Convert PDF pages to PNG images, choose selected pages and review image quality. Learn when PNG is a better choice than JPG.",
    category: "tutorials",
    tags: ["pdf to png", "images", "design"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-31",
    updatedAt: "2026-12-01",
    content: `PNG is a lossless raster image format. It is useful for rendered diagrams, text and screenshots where JPEG compression artifacts would be distracting. It does not preserve editable PDF vectors or guarantee transparency.

## Convert PDF to PNG

1. Open [PDF to PNG](/pdf-to-png) and select your document.
2. Select the pages you want and choose the available image settings.
3. Convert and preview the output.
4. Download individual images or the ZIP when exporting multiple pages.

The pages are rendered in your browser. Higher resolution may improve small text but increases image size and memory use.

## PNG versus JPG

Use PNG for sharp rendered text and diagrams. Use [PDF to JPG](/pdf-to-jpg) when smaller image files are important. Neither output retains selectable PDF text as editable text.

If you want the individual photos embedded in a PDF rather than a picture of each entire page, use [Extract Images](/extract-images-from-pdf). Keep the original PDF for vector editing, text searching and interactive forms.`
  },
  {
    slug: "remove-pages-from-pdf-fast",
    title: "How to Quickly Remove Pages from a PDF",
    excerpt: "Delete cover pages, blank pages, and unwanted sections directly in your browser.",
    category: "tutorials",
    tags: ["remove pages", "organize pdf", "delete"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-01",
    updatedAt: "2026-12-16",
    content: `Removing pages is useful for correcting duplicate scans or sharing an excerpt. It differs from deleting confidential text on a page.

## Try a three-page document

Download the [mixed-orientation sample](/samples/mixed-orientation.pdf). Each page has a printed identifier. Open [Delete PDF Pages](/delete-pdf-pages), select page 2 and export. The expected output is two pages with printed identifiers 1 and 3, in that order. Reopen the output to verify both content and page count.

## Delete or extract?

Use Delete Pages when you know which pages to discard. If you only need a few pages of a long report, [Extract PDF Pages](/extract-pdf-pages) may be simpler. Use [Split PDF](/split-pdf) when the recipient needs separate files. Printed numbers and viewer page indices may differ, so inspect the thumbnails.

## Before removing a page

Keep the original. Check that a seemingly blank reverse side is not required by the receiving organization. Rewriting may affect links, bookmarks or digital signatures. Do not remove mandatory application evidence merely to meet an upload limit; try [Compress PDF](/compress-pdf) first.

Deleting a page does not securely redact information elsewhere in a document. Check attachments and metadata when preparing a confidential copy.`
  },
  {
    slug: "how-to-convert-word-to-pdf-on-mac",
    title: "How to Convert a Word Document to PDF on a Mac",
    excerpt: "Compare native Mac export and online DOCX conversion, with layout and privacy checks.",
    category: "productivity",
    tags: ["mac", "word to pdf", "apple"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-02",
    updatedAt: "2026-12-01",
    content: `If you have a Word document on a Mac, exporting directly from the application that created it is often the best starting point. That application is more likely to have the original fonts and layout information.

## Export from Word or Pages

In Word, use its save or export options to select PDF. In Pages, open a compatible document and use the PDF export option. Inspect the document before export because importing a DOCX into another editor can change layout.

## Use LazyPDF when you need a browser option

Open [Word to PDF](/word-to-pdf), select a DOCX file up to 4 MB and start conversion. This is a server-assisted workflow: the selected file is sent to the conversion service. Use a local export instead if the file contains information that you are not authorized to upload.

## Example: check a two-page resume

Compare the resulting PDF with your Word document. Check that the last heading has not moved to a new page, tables fit the page width, contact links work and special characters are present. Font substitution can change line breaks and pagination.

Keep the original DOCX for future editing. No converter guarantees an exact match across all fonts, documents and operating systems. The final PDF should be checked in a separate viewer before submission.`
  },
  {
    slug: "how-to-add-background-color-pdf",
    title: "How to Change a PDF Background or Reading Color",
    excerpt: "Distinguish viewer color settings from permanently changing a document's design.",
    category: "pdf-tips",
    tags: ["background", "design", "reading"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-03",
    updatedAt: "2026-12-01",
    content: `There are two different reasons to change the background of a PDF. You may want a more comfortable reading appearance on your screen, or you may want the exported document itself to have a different background.

## For reading on your own device

Check your PDF viewer for accessibility or page color settings. Some viewers can replace white backgrounds or invert colors without modifying the underlying file. This is helpful when you want to keep the document unchanged for printing or sharing.

## For a document you plan to publish

If you have the original Word or design file, change the page background there and export a fresh PDF. Review contrast between foreground text, links, diagrams and the new background. The resulting document should also be readable when printed in grayscale.

## Working with an existing PDF

LazyPDF does not currently offer a dedicated background replacement tool. [Edit PDF](/edit-pdf) supports adding objects, but placing a filled shape over existing text is not the same as changing the background and can obscure information. A specialized desktop PDF editor may be needed for existing page content.

Always keep the original. Inspect each page and print a sample when appearance matters. Do not use background changes as a substitute for permanent redaction.`
  },
  {
    slug: "is-it-safe-to-merge-medical-records-online",
    title: "How to Handle Sensitive PDF Records When Merging Documents",
    excerpt: "Practical privacy precautions for combining confidential documents, including medical records.",
    category: "security",
    tags: ["medical", "privacy", "merge pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-04",
    updatedAt: "2026-12-01",
    content: `Medical records often contain sensitive personal information. Whether you can use an online tool depends on the information, your organization's rules and the privacy and security properties of the service. Local processing can reduce upload exposure, but it does not establish compliance with every applicable privacy obligation.

## Minimize the information you share

Ask the recipient which documents and dates are required. Avoid combining unrelated records just because they are available. Keep the originals in an appropriately protected location and work on copies.

## Choose an approved workflow

If you are handling records for an organization, use the software and transfer method it approves. If it prohibits browser services, use approved offline software instead. LazyPDF's [Merge PDF](/merge-pdf) tool processes selected PDF files locally; Office conversion is a different server-assisted service. Read the [privacy policy](/privacy-policy) before choosing a tool.

## Check the merged copy

Verify the order, page count and recipient. Remove unrelated pages and inspect for unintended information. Be aware that a merged file can retain metadata and other document features. Send records through the recipient's approved secure channel rather than assuming an email attachment is appropriate.

Local processing does not guarantee absolute confidentiality or legal compliance. Device security, browser extensions, local drafts and the way you store or share the exported file also matter.`
  },
  {
    slug: "how-to-make-pdf-read-only",
    title: "Can You Make a PDF Read-Only? Passwords and Editing Limits",
    excerpt: "Understand the difference between encryption, viewer restrictions, flattening and document integrity.",
    category: "security",
    tags: ["read only", "protect pdf", "permissions"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-05",
    updatedAt: "2026-12-01",
    content: `A read-only document usually means that its recipient is expected to view it rather than change it. No ordinary PDF can guarantee that an authorized reader will never reproduce or alter information outside the original file.

## Choose the protection that matches your goal

- For confidential information, an opening password can restrict access to the encrypted file.
- For a finalized form, flattening fields can make them noninteractive, but does not prevent all editing.
- For verification of authenticity and changes, use an appropriate certificate-based digital signature or a controlled document-distribution system.

## What LazyPDF can do

[Protect PDF](/protect-pdf) encrypts a PDF using an opening password. It is not a general-purpose rights-management system. [Flatten PDF](/flatten-pdf) can flatten form fields or create an image-based copy of regular pages. Image-based flattening removes searchable text and may change accessibility and other interactive features.

## Example: distribute a price list

Keep the original editable document, export a PDF and label it with a revision date. Publish the approved copy from a trusted location. If the price list is confidential, use encryption and a secure sharing channel. A recipient who can read the prices may still copy or recreate them.

Always verify the exported file in another viewer. Do not promise that editing, printing, copying or screenshots are impossible.`
  },
  // --- 20 NEW ARTICLES (BATCH 3) ---
  {
    slug: "how-to-insert-pages-into-existing-pdf",
    title: "How to Insert Pages Into an Existing PDF",
    excerpt: "Add a new cover sheet, an extra invoice, or a signed appendix into a PDF you've already created — without rebuilding the whole file.",
    category: "tutorials",
    tags: ["insert pages", "organize pdf", "add pdf pages", "merge pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-06",
    content: `## Why you sometimes need to add pages, not build a new file

Most PDF guides assume you're starting from scratch: you have a stack of separate documents and you want to combine them into one. But a very common real-world situation is different — you already have a finished PDF, and you just need to slot one or two extra pages into a specific spot. Maybe a client asks you to add a signed NDA to the front of a proposal, or you forgot to include an appendix table in a report that's already 40 pages long.

Rebuilding the entire document from the original source files is wasteful and often impossible if you no longer have the source files — only the finished PDF. The good news is that inserting pages into an existing PDF doesn't require touching the original at all.

## How page insertion actually works

A PDF file is really a collection of individually addressable pages with a table of contents that tells a reader what order to display them in. Inserting a page is just a matter of:

1. Taking the page(s) you want to add (either from another PDF, or a single-page PDF you've created from an image or document).
2. Deciding exactly where in the sequence they belong.
3. Rebuilding that ordered table of contents so the new pages appear in the right spot.

None of the existing content has to be touched, re-rendered, or re-encoded. This is why the process is instant even for very large files.

## Step-by-step: inserting pages with Lazy PDF

1. **Prepare the page you want to insert.** If it's a photo or scanned page, first turn it into a PDF using [JPG to PDF](/jpg-to-pdf). If it's a Word document, use [Word to PDF](/word-to-pdf) first.
2. **Open the [Merge PDF](/merge-pdf) tool.** Although it's labeled "merge," this is exactly the mechanism you need — you're combining your original document with the new page(s).
3. **Upload both files.** Drop your original PDF and the new page(s) into the tool.
4. **Reorder them visually.** Drag the new page's thumbnail into the exact position you want — before the cover, after page 12, or at the very end.
5. **Merge and download.** The tool stitches everything into a single, correctly ordered file in your browser. Nothing is uploaded to a server in the process.

## Common scenarios where this comes up

- **Adding a signature page** you just collected from a client to the end of a contract.
- **Inserting an updated pricing table** into the middle of a proposal without redesigning the whole document.
- **Slipping a cover letter** in front of a resume that was already exported as a PDF.
- **Adding an appendix or exhibit** to a legal filing after the main document was finalized.

## Mistakes to avoid

**Don't just re-scan the whole document.** If you already have a finished PDF, rescanning everything to include one new page introduces unnecessary image compression and quality loss on pages that were already fine.

**Watch your page order carefully before downloading.** Once you've merged and saved, you'll need to redo the whole process if a page ends up out of sequence. Zoom into thumbnails before finalizing if the layout matters (as with numbered exhibits or paginated reports).

**Keep an eye on page numbering.** If your original document had printed page numbers baked into the design (not added digitally), inserting new pages in the middle will make those numbers inaccurate. In that case, it's often cleaner to add page numbers digitally after inserting, rather than relying on numbers that were part of the original page design.

## Frequently asked questions

**Can I insert a page from a scanned image?** Yes. Convert the image to a single-page PDF first with [JPG to PDF](/jpg-to-pdf), then merge it into your target document at the position you want.

**Will inserting pages change the file size much?** Only by the size of the pages you're adding — the rest of the document is unaffected. If the resulting file gets too large for email, run it through [Compress PDF](/compress-pdf) afterward.

**Can I insert pages into a password-protected PDF?** You'll need to unlock it first if you know the password, since encrypted content can't be read or rearranged. Use [Unlock PDF](/unlock-pdf) with your password, insert the new pages, then re-protect the finished document with [Protect PDF](/protect-pdf) if needed.

Inserting pages is one of those small tasks that feels like it should be simple — and with the right tool, it is. You never need special software, and because everything happens locally in your browser, your documents are never uploaded anywhere in the process.`
  },
  {
    slug: "how-to-convert-pdf-to-csv",
    title: "How to Convert a PDF to CSV for Spreadsheets and Databases",
    excerpt: "Turn tabular data trapped inside a PDF into a clean CSV file you can import into Excel, Google Sheets, or a database.",
    category: "tutorials",
    tags: ["pdf to csv", "data extraction", "spreadsheets", "pdf to excel"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-07",
    content: `## What CSV is for, and why PDFs aren't it

CSV (comma-separated values) is the simplest possible way to represent tabular data — rows and columns, separated by commas, with no formatting, fonts, or styling attached. It's the universal language that spreadsheet apps, databases, and analytics tools all understand.

PDFs are the opposite: they're designed to look identical no matter what device opens them, which means the "rows and columns" you see are really just text positioned at exact coordinates on a page. There's no underlying concept of a table structure at all — a PDF doesn't know that the number in the third row and second column belongs to a specific field. That's why copying a table out of a PDF and pasting it into Excel usually produces a jumbled mess.

## When you actually need PDF-to-CSV instead of PDF-to-Excel

If your end goal is simply to view and lightly edit the data, converting straight to Excel with a tool like [PDF to Excel](/pdf-to-excel) is usually the better choice — it preserves formatting and multiple sheets. CSV becomes the better format specifically when:

- You're importing the data into a database, CRM, or analytics pipeline that expects plain CSV.
- You need the smallest possible file size with no formatting overhead.
- You're feeding the data into a script, a data-cleaning tool, or a business intelligence platform.
- You want a format that's guaranteed to open identically in any spreadsheet software, without compatibility quirks.

## How to get from PDF to usable CSV

1. **Convert the PDF to Excel first.** Use [PDF to Excel](/pdf-to-excel) to extract the table structure — this step does the heavy lifting of recognizing rows, columns, and cell boundaries.
2. **Clean up the extracted table.** PDF tables can extract with the odd merged cell or stray header row, especially if the source PDF had multi-line cells. A quick scan through the spreadsheet before exporting saves headaches later.
3. **Export as CSV.** Once the data looks correct in spreadsheet form, use your spreadsheet software's "Save As" or "Export" option and choose CSV (Comma delimited).

## Tips for getting clean extractions

**Start with a text-based PDF, not a scan.** If your PDF was created directly from a spreadsheet or database export, the text is already digital and extraction will be near-perfect. If it's a scanned image of a printed table, run it through [OCR PDF](/ocr-pdf) first so there's actual selectable text to extract.

**Simple tables extract more reliably than complex ones.** Tables with merged header cells, nested sub-tables, or nonstandard column widths are harder for any extraction engine to interpret correctly. If you have control over how the source PDF was generated, simpler table layouts save time downstream.

**Check for hidden decimal or currency formatting issues.** Numbers with currency symbols, thousands separators, or trailing footnote marks (like an asterisk) sometimes need a quick find-and-replace pass in the spreadsheet before the CSV export, especially if you're importing into a system that expects raw numeric values.

## Common mistakes to avoid

- **Skipping the OCR step on scanned documents** — you'll extract nothing usable if the "text" is actually just an image of text.
- **Assuming every row extracted perfectly** — always spot-check a sample of rows against the original PDF before trusting the data for analysis.
- **Exporting with the wrong delimiter** — some systems expect semicolons instead of commas, particularly in regions where commas are used as decimal separators. Check your target system's requirements before importing.

## Frequently asked questions

**Can I convert a PDF with multiple tables at once?** Yes — extract to Excel first, where each table typically lands in its own sheet or section, then export the relevant sheet as CSV.

**What if my PDF table has no visible grid lines?** Extraction engines look for consistent text alignment, not just visible lines, so borderless tables usually still extract correctly as long as the columns are evenly spaced.

**Is my financial or business data safe during conversion?** As long as you use a browser-based tool rather than uploading to a server, your data is processed locally on your own device and never transmitted anywhere.

Once your data is in CSV form, it's ready to move anywhere — a database import, a Python script, or a fresh spreadsheet analysis — without any of the visual baggage of the original PDF.`
  },
  {
    slug: "pdf-accessibility-tagged-pdf-screen-readers",
    title: "PDF Accessibility Explained: Tagged PDFs and Screen Readers",
    excerpt: "Understand what makes a PDF accessible to screen reader users, and why an untagged, scanned PDF can lock out readers with visual impairments.",
    category: "pdf-tips",
    tags: ["accessibility", "screen readers", "tagged pdf", "ocr"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-08",
    content: `## Why some PDFs are invisible to screen readers

A sighted person looking at a PDF sees headings, paragraphs, tables, and images arranged on a page. A screen reader, by contrast, has no idea what any of that visual layout means unless the PDF explicitly tells it. Many PDFs — especially ones exported from scanners or older software — are essentially just a flat picture of text with no underlying structure at all. To a screen reader, a page like that is silent: there's nothing to read aloud.

This isn't a hypothetical edge case. Government forms, academic papers, product manuals, and business reports are all routinely shared as PDFs, and a meaningful share of readers rely on assistive technology to access them. If a PDF isn't built with accessibility in mind, it can quietly exclude a portion of its intended audience.

## What makes a PDF "tagged"

A tagged PDF has an invisible structural layer sitting behind the visual layout. This layer tells assistive software:

- Which text is a heading, and what level (H1, H2, H3)
- Which blocks of text are paragraphs versus captions or footnotes
- The correct reading order, which doesn't always match the visual left-to-right order (this matters a lot for multi-column layouts)
- What an image represents, via alternative text
- Which cells in a table belong to which row and column headers

Without these tags, a screen reader either reads content in the wrong order, skips it entirely, or announces "image" with no further context for a chart or diagram that might contain critical information.

## The two most common accessibility failures

**1. Scanned documents with no text layer.** If a document was created by physically scanning a paper page, it's just a picture — even though it looks exactly like a normal document to a sighted reader. Running the file through [OCR PDF](/ocr-pdf) adds an invisible, selectable text layer underneath the image, which is the essential first step toward accessibility. OCR alone doesn't create full tagging, but it's the difference between a completely silent document and one that can at least be read aloud, searched, and copied.

**2. Reading order that doesn't match visual order.** In multi-column layouts (like newsletters or two-column academic papers), a screen reader might jump from the top of column one straight across to the top of column two, reading gibberish, instead of finishing column one first. This has to be fixed in the source document structure rather than the PDF itself.

## Practical steps to improve accessibility

1. **Start with a text-based source whenever possible.** A PDF exported from Word or Google Docs carries much more structural information than one created by photographing a page.
2. **Run scanned documents through OCR** using [OCR PDF](/ocr-pdf) so there's at least a searchable, readable text layer.
3. **Use real headings in your source document**, not just bold, larger text. Word and Google Docs both have heading styles (Heading 1, Heading 2) that carry through into the exported PDF's structure.
4. **Add alt text to images** in your source document before exporting, describing what the image conveys.
5. **Keep tables simple**, with a single header row, so the row/column relationships are unambiguous.

## Common myths about PDF accessibility

**"If it looks fine on screen, it's accessible."** Visual appearance and underlying structure are completely separate. A document can look perfect and still be unreadable by a screen reader.

**"OCR alone makes a document fully accessible."** OCR adds a text layer, which is a major improvement over a blank image, but full accessibility also depends on proper heading structure, reading order, and alt text — things OCR doesn't add on its own.

**"Accessibility only matters for government documents."** Any PDF meant for a general audience — a course syllabus, a product spec sheet, a job application form — benefits from being usable by everyone who might need to read it.

## Frequently asked questions

**How can I check if a PDF has a real text layer?** Try selecting text with your cursor. If you can highlight individual words, there's a text layer. If your selection just draws a box around the whole page, it's an image.

**Does converting a scanned PDF with OCR change how it looks?** No — OCR adds an invisible text layer behind the existing image; the visual appearance of the page stays exactly the same.

**Is there a difference between "readable" and "accessible"?** Yes. A document with OCR text is readable (searchable, selectable, and can be read aloud roughly in order). A fully accessible document also has correct structural tags, reading order, and alt text, which typically requires attention at the point of document creation.

Accessibility is rarely a single checkbox — it's a combination of good source-document habits and, where scanning is unavoidable, adding a proper text layer with OCR.`
  },
  {
    slug: "how-to-fill-out-pdf-forms-online",
    title: "How to Fill Out a PDF Form Online Without Printing It",
    excerpt: "Stop printing, signing, and re-scanning forms. Here's how to fill in PDF form fields digitally, even on forms that weren't built as fillable forms.",
    category: "tutorials",
    tags: ["fill pdf forms", "pdf forms", "sign pdf", "edit pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-09",
    content: `## The print-sign-scan cycle nobody enjoys

You get an application, a consent form, or a tax document as a PDF attachment. The old-fashioned response is to print it, fill it in by hand, sign it, scan it back in, and email it — a process that can easily take fifteen minutes for a one-page form and requires equipment (a printer and a scanner) that not everyone has readily available anymore.

The good news is that most forms can be completed entirely on-screen, whether or not they were originally built with interactive form fields.

## Two types of PDF forms

**Interactive forms** have real form fields built in — text boxes, checkboxes, and dropdowns that you can click into directly in any modern PDF viewer. These are common for official applications, tax forms, and HR documents built with form-authoring software.

**Flat, non-interactive forms** are just a picture of a form layout with blank lines and boxes, but no actual clickable fields behind them. These are common with older documents, forms created from scans, or simple templates exported without form tools.

## How to tell which type you have

Open the PDF and click near one of the blank lines. If your cursor turns into a text-entry cursor and a highlighted box appears, it's interactive — you can just start typing. If nothing happens when you click, it's a flat form, and you'll need to add text manually.

## Filling in a flat (non-interactive) form

1. **Open your document in an editor** like [Edit PDF](/edit-pdf).
2. **Add text boxes** directly onto the blank lines or boxes in the form. Position each box precisely over where the answer should go.
3. **Type your answers.** Match the font size to the rest of the document so it looks intentional rather than pasted on.
4. **Add checkmarks or an X** into checkbox fields using a small text box or a simple shape.
5. **Sign where needed** using [Sign PDF](/sign-pdf) to draw, type, or upload your signature.
6. **Save and export.** The finished form now has your answers baked permanently into the page.

## Filling in an interactive form

If the form already has real fields, you can usually just click into each one and type directly using your PDF viewer's built-in form mode. Once every field is complete, it's worth flattening the form before sending it back, so the recipient sees your final answers rather than editable fields they could accidentally change.

## Tips for a professional-looking result

- **Zoom in before placing text** so your answers line up precisely with the printed lines, rather than floating slightly above or below them.
- **Use a consistent font size** across all your answers — mixing sizes makes a form look sloppy even if the content is correct.
- **Double-check date formats.** Many official forms expect a specific format (MM/DD/YYYY vs. DD/MM/YYYY); don't assume your default works.
- **Flatten the final document** so nobody can accidentally shift your entered text out of place after you've sent it.

## Common mistakes to avoid

**Typing answers that don't align with the lines.** This is the single biggest giveaway of a digitally filled form done carelessly — take the extra thirty seconds to align text boxes properly.

**Forgetting to sign before exporting.** It's easy to fill in every field, save, and only realize afterward that the signature line is still blank.

**Sending back an editable form.** Unless the recipient specifically needs editable fields (rare), flatten the document so your answers can't be accidentally altered downstream.

## Frequently asked questions

**Can I fill out a form on my phone?** Yes, browser-based tools work the same way on mobile browsers as they do on desktop, though precise alignment is easier with more screen space.

**What if the form requires an official wet-ink signature?** Some legal and government forms genuinely require physical signatures — check the form's instructions. For everything else, a typed or drawn digital signature added via [Sign PDF](/sign-pdf) is generally accepted.

**Is it safe to fill out sensitive forms (tax, medical, legal) online?** It depends entirely on whether the tool uploads your file. Browser-based tools that process everything locally never transmit your form data anywhere, which is the safer choice for sensitive paperwork.

Skipping the printer entirely saves time and paper, and in most cases produces a cleaner, more legible result than handwriting ever could.`
  },
  {
    slug: "electronic-signature-vs-digital-signature",
    title: "Electronic Signature vs. Digital Signature: What's the Difference?",
    excerpt: "These two terms get used interchangeably, but they mean very different things legally and technically. Here's what actually distinguishes them.",
    category: "security",
    tags: ["e-signature", "digital signature", "sign pdf", "legal"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-10",
    updatedAt: "2026-12-16",
    content: `## Why the terminology confusion happens

"Electronic signature" and "digital signature" sound like synonyms, and most people use them that way in casual conversation. But in the world of document security and contract law, they describe two genuinely different things — one is a broad legal concept, and the other is a specific cryptographic technology. Understanding the difference matters if you're evaluating whether a signed document will hold up to scrutiny.

## Electronic signature: the legal concept

An electronic signature is any electronic indication of a person's intent to agree to the contents of a document. This is deliberately broad. Under laws like the U.S. ESIGN Act and similar frameworks elsewhere, an electronic signature can be:

- A typed name at the bottom of an email
- A scanned image of a handwritten signature pasted into a document
- A signature drawn with a mouse or touchscreen
- Simply clicking an "I Agree" button

What makes something a legally recognized electronic signature isn't the technology behind it — it's whether there's clear evidence of the signer's identity and their intent to be bound by the document. For everyday agreements, quotes, NDAs, and internal approvals, this is usually all that's needed.

## Digital signature: the cryptographic technology

A digital signature is a specific technical mechanism, not a legal category. It uses public-key cryptography to do two things an ordinary electronic signature can't:

1. **Verify the identity of the signer** through a certificate issued by a trusted authority.
2. **Detect any tampering** with the document after signing — if a single character changes after the signature is applied, the signature becomes invalid.

Digital signatures are a *subset* of electronic signatures — every digital signature is legally an electronic signature, but not every electronic signature uses digital signature technology. This is why some official government forms, notarized documents, or high-value financial contracts specifically require a digital signature rather than just any electronic signature.

## When each one is appropriate

**Use a simple electronic signature for:**
- Internal approvals and sign-offs
- Freelance contracts and client agreements
- NDAs and standard business paperwork
- Quotes, proposals, and informal agreements

**Consider a digital signature (or a notarized/certified process) for:**
- Documents requiring proof they weren't altered after signing
- Certain government filings that explicitly mandate certificate-based signatures
- High-value contracts where tamper-evidence is a specific requirement

## How to add a simple electronic signature to a PDF

For the vast majority of everyday documents, you can add a legally valid electronic signature directly in your browser:

1. Open your document with [Sign PDF](/sign-pdf).
2. Choose to draw your signature with your mouse or trackpad, type your name in a signature font, or upload an image of your handwritten signature.
3. Position it on the signature line.
4. Save the signed copy and check the placement in a separate viewer.

A visible mark can still be modified. Confirm the required signing method with the recipient before submitting a document.

## Mistakes to avoid

**Assuming any signed PDF automatically qualifies as a digital signature.** Drawing a signature with your mouse is a valid electronic signature, but it isn't cryptographically verified and doesn't provide tamper-evidence.

**Ignoring your specific document's requirements.** Some contracts and government forms specify exactly what kind of signature is acceptable — always check before assuming a simple signature will be sufficient.

**Changing a digitally signed document.** Editing or flattening a PDF after signing can invalidate certificate signatures. Keep the original signed file and request a new signature if a correction is required.

## Frequently asked questions

**Is a typed name as valid as a drawn signature?** In most jurisdictions, yes — what matters legally is evidence of intent, not the visual style of the mark.

**Do I need special software for a digital (certificate-based) signature?** Yes, typically — certificate-based signing requires a recognized digital certificate authority, which is a separate service from simple e-signature tools.

**Can I use a simple electronic signature for a business contract?** In most cases, yes. The majority of everyday commercial agreements are perfectly valid with a standard electronic signature, as long as both parties can be clearly identified.

Understanding which category your document falls into helps you choose the right process — and avoid either over-engineering a simple approval or under-securing a document that genuinely needs stronger guarantees.`
  },
  {
    slug: "how-to-convert-powerpoint-to-pdf",
    title: "How to Convert PowerPoint to PDF and Preserve Slide Layout",
    excerpt: "Convert PPTX slides to PDF online or export from PowerPoint. Learn how to retain slide layout, check fonts and reduce the exported file size.",
    category: "tutorials",
    tags: ["powerpoint to pdf", "presentations", "convert", "slides"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-11",
    updatedAt: "2026-12-16",
    content: `## Choose the right conversion method

PDF is useful for sharing a presentation without requiring the recipient to have PowerPoint installed. Ordinary slide-to-PDF export is static: animations, transitions and embedded media playback are not preserved as in the original presentation. Keep your PPTX as the editable master.

## Preserve the appearance of your slides

1. Open the presentation in PowerPoint or another presentation editor that can render the original slides.
2. Use its PDF export or print-to-PDF option. Choose full slides, handouts or notes pages as appropriate.
3. Review every exported page, paying attention to fonts, charts, image placement and hidden or animated elements.
4. If the PDF is too large, use [Compress PDF](/compress-pdf). Start with text-preserving compression and check the resulting readability.

## Convert PPTX to PDF online with LazyPDF

1. Open [PowerPoint to PDF](/powerpoint-to-pdf) and select a PPTX presentation up to 4 MB.
2. Start conversion. The selected file is sent to our conversion service, which uses LibreOffice Impress to render the slides.
3. Preview the resulting PDF and check fonts, charts, images and slide spacing before downloading.

This creates a static PDF from the slide design rather than extracting only the text. Missing fonts and complex effects can change the appearance; animations and transitions are not preserved. Keep the original presentation. If the file is too large to upload, use PowerPoint's own PDF export and then [compress the PDF](/compress-pdf) if necessary.

## Check a sample slide before sharing

Find the slide with the longest heading, the smallest chart labels and the most crowded table. Compare that slide with the matching PDF page at the same zoom. A heading that wraps onto a second line can cover the chart even if the page count is correct.

If a font changes, try exporting from the device where the original font is installed. If an animated diagram shows several layers at once, make a separate static slide for each stage and export again. For a presentation over 4 MB, use the presentation editor’s own PDF export.

## Frequently asked questions

**Can I preserve animations?** Not in an ordinary static PDF export. Share the original presentation or an appropriate video export when animation is essential.

**Can I edit the converted slides?** Keep the original PPTX. LazyPDF's [PDF to PowerPoint](/pdf-to-powerpoint) makes slide images from PDF pages; it does not recreate the original editable objects.

**Can I add page numbers to the exported PDF?** Yes, use [Add Page Numbers](/add-page-numbers-to-pdf) and inspect the placement before downloading.`
  },
  {
    slug: "compress-pdf-for-job-application-email",
    title: "How to Shrink Your Resume PDF for Job Application Uploads",
    excerpt: "Meet job portal upload limits while keeping resume text searchable and readable for recruiters and applicant tracking systems.",
    category: "productivity",
    tags: ["compress pdf", "resume", "job application", "job search"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-12",
    updatedAt: "2026-11-28",
    content: `A job portal may reject a perfectly readable resume if it exceeds its file limit. The goal is not simply the smallest possible PDF: the recruiter and applicant tracking system (ATS) should still be able to read your experience and contact information.

## Check the upload instructions first

Find the exact size and format requirements on the application form. One employer may accept several megabytes while another sets a much smaller limit. Do not assume a single maximum applies to every portal.

## Reduce the source document

If you have the original resume in Word or a design editor, remove decorative background images, resize large photos to the display size, and use fewer font families. Export a PDF with selectable text rather than taking a screenshot of the resume.

## Compress the PDF without flattening the text

1. Open [Lazy PDF's free PDF compressor](/compress-pdf).
2. Select your resume and enter the portal's limit, such as 100 KB, 200 KB, 500 KB or 1 MB.
3. Choose Preserve searchable text and compress. This optimizes the PDF structure without rasterizing the pages.
4. Review the actual file size, layout and text before downloading.

If the file still exceeds the limit, try simplifying and re-exporting the original resume. Stronger image-based compression may reduce the size, but it removes searchable text and is not recommended for an ATS resume.

## Test the final document

Open the downloaded PDF, select a sentence and paste it into a plain text editor. Confirm that the text remains readable and that your name, email, phone number, dates and links are correct. This is a useful basic check, not a guarantee of compatibility with every ATS.

If your upload contains unrelated extra pages and the employer allows separate files, [Split PDF](/split-pdf) can help. Keep a high-quality master copy for future edits.

Read [how to compress a PDF while preserving quality](/blog/compress-pdf-without-losing-quality) for more details, or use the [PDF compressor](/compress-pdf) to check whether your resume can fit its required size.`
  },
  {
    slug: "how-to-view-edit-pdf-metadata",
    title: "How to View and Edit PDF Metadata (Author, Title, and Hidden Info)",
    excerpt: "Every PDF carries hidden metadata — author name, creation software, sometimes even your computer's username. Here's how to check and clean it up.",
    category: "pdf-tips",
    tags: ["pdf metadata", "privacy", "document properties"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-13",
    updatedAt: "2026-12-16",
    content: `## The information hiding behind every PDF

Open the "Document Properties" panel of almost any PDF and you'll find a small set of fields most people never think about: Title, Author, Subject, Keywords, Creation Date, and the name of the software that generated the file. This is called metadata — data about the document, rather than the document's actual content.

Metadata is genuinely useful in a lot of contexts. It's what lets a document management system sort files by author, or lets a search engine display an accurate page title. But it can also leak information you didn't intend to share. A resume exported from a template might still carry the *original template author's* name in the Author field. A confidential internal report might reveal the exact software version and computer username of whoever created it — details that are irrelevant, and sometimes mildly embarrassing, once the document goes external.

## What information is typically stored

- **Title** — often auto-filled from the filename or document heading
- **Author** — frequently the name tied to the software license or computer account that created the file, not necessarily the actual writer
- **Subject and Keywords** — sometimes populated automatically by templates
- **Creation and Modification dates** — the actual timestamps of when the file was made and last edited
- **Producer/Creator software** — the specific application and version used to generate the PDF

None of this is visible on the printed or displayed page — it only shows up if someone specifically opens the document properties panel, but that's a normal, easy action for anyone who receives your file.

## How to check your PDF's metadata

Most PDF viewers have a "Document Properties" or "Document Info" option in the File menu or right-click context menu. This displays the current metadata fields without needing any special tool.

## How to edit or remove metadata

1. Open the [PDF Metadata Editor](/edit-pdf-metadata) and choose your document.
2. Check the reported PDF version and page count. Confirm that you chose the final copy.
3. Replace the title, author, subject or keywords, then choose **Save metadata**.
4. Reopen the download in a PDF reader and check Document Properties. A browser tab may still use the filename as its label.

If you want to clear common document properties together, try [Remove PDF Metadata](/remove-pdf-metadata). Review separate XMP metadata, attachments, comments and the file name before sharing. Names can remain in those locations.

## When cleaning up metadata actually matters

- **Before sharing externally** a document that started life as an internal draft, especially if the Author field still shows someone else's name from a shared template.
- **Before submitting a resume, portfolio, or writing sample** where you'd rather the document properties show your name, not the template creator's.
- **Before publishing** a report or whitepaper publicly, where accurate, professional-looking metadata reflects better on the finished document.
- **When privacy specifically matters** — for instance, avoiding an internal computer username appearing in a document being shared outside your organization.

## What metadata cleanup does not do

It's worth being clear about what this process doesn't cover. Removing document properties metadata doesn't touch the visible content of your PDF, and it's a separate step from redaction — hiding sensitive text that appears directly on the page requires a proper redaction tool, not a metadata edit. Metadata cleanup also doesn't remove content that's inside embedded images (like a photo's own EXIF data) unless that image is separately processed.

## Common mistakes to avoid

**Assuming a "Save As" removes old metadata.** Simply re-saving a file, or even converting it to another format and back, often carries the original metadata straight through unless you specifically clear it.

**Forgetting metadata exists at all.** Because it's invisible on the page itself, it's easy to overlook — worth a quick check before sending any document to a client, employer, or public audience where you'd rather present a clean, professional file.

**Confusing metadata cleanup with content redaction.** These solve two different problems — metadata is about the file's properties, while redaction is about text visible on the actual pages.

## Frequently asked questions

**Does every PDF have metadata?** No. Some files have no document information dictionary. Empty fields alone do not prove that the file is anonymous.

**Can metadata be seen without opening Document Properties?** It's not visible on the rendered page itself, but it is easily accessible to anyone who checks — including some automated tools that scan files.

**Will editing metadata change how my PDF looks or prints?** No — metadata is entirely separate from the visible page content and has zero effect on layout, text, or images.

A quick metadata check takes seconds and is a good habit before sending any document outside your immediate team, especially one that started from a shared template.`
  },
  {
    slug: "convert-pdf-to-instagram-carousel-images",
    title: "How to Turn a PDF Into an Instagram Carousel (Step-by-Step)",
    excerpt: "Repurpose a report, guide, or slide deck as a swipeable Instagram carousel by converting each page into a properly sized image.",
    category: "productivity",
    tags: ["pdf to jpg", "instagram", "social media", "content repurposing"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-14",
    updatedAt: "2026-12-01",
    content: `To turn a PDF into carousel images, open [PDF to JPG](/pdf-to-jpg), select the pages in order and export them as individual images or a ZIP. Check each image for readable text and the aspect ratio you want before uploading to Instagram.

## Why PDFs make surprisingly good carousel source material

If you've already written a guide, a mini-report, or a set of slides as a PDF, you've effectively done the hardest part of building an Instagram carousel: structuring information into discrete, sequential chunks. Instagram carousels reward exactly that format — a swipeable series of individual "slides," each making one clear point. Rather than starting from a blank design template, converting an existing PDF into individual images gives you a fast, low-effort way to repurpose content you've already created.

## The core workflow

1. **Design (or check) your PDF at the right proportions first.** Instagram carousels display best as square (1:1) or portrait (4:5) images. If your source PDF is a standard letter-size document (8.5 x 11), each exported image will come out as a tall rectangle that doesn't match Instagram's aspect ratio well — it's worth adjusting your source document's page size before exporting if you're building this specifically for social media, rather than repurposing an existing standard document as-is.
2. **Convert each page to an image.** Use [PDF to JPG](/pdf-to-jpg), choose a target resolution and export a ZIP with one JPG per page. A one-page PDF can be downloaded directly as an image. Extract the ZIP before uploading your carousel.
3. **Review the exported images in order.** Since Instagram carousels display in the order you upload them, keep your exported files clearly numbered (most tools export them as page-1, page-2, etc. automatically) so you upload them in the right sequence.
4. **Upload to Instagram as a carousel post**, selecting all the exported images and confirming the order before publishing.

## Designing your PDF with carousels in mind

If you're creating a document specifically to become a carousel (rather than repurposing something that already exists), a few adjustments make a big difference:

- **Set your page size to a square or portrait ratio** rather than standard letter/A4, so each exported image doesn't need cropping later.
- **Keep text large and minimal per page.** A carousel slide is viewed briefly on a phone screen — dense paragraphs that work fine in a printed report will feel overwhelming as a single Instagram slide.
- **Use consistent branding across every page** — the same color palette, font, and logo placement — so the exported images feel like one cohesive post rather than a random set of images.
- **End with a clear final slide** that includes a call to action, since that's the last thing a swiping viewer will see before deciding whether to engage further.

## Repurposing an existing document (not built for carousels)

If you're working from a PDF that was originally designed as a standard report or slide deck, expect some manual cleanup:

- **Crop out oversized margins** using an editing tool so the content fills more of the frame once it becomes a square or portrait image.
- **Consider recombining dense pages.** A report page with three paragraphs of text might work better split across two simpler carousel slides than crammed into one.
- **Check text size at actual carousel dimensions.** Text that's perfectly readable on a full-size printed page can become too small to read comfortably on a phone screen once shrunk into a carousel slide.

## Common mistakes to avoid

**Uploading in the wrong order.** Double-check the numbering of your exported image files before uploading — a carousel that jumps out of sequence undermines the whole format.

**Using a standard letter-size layout without adjustment.** Tall, narrow rectangle images look awkward and get cropped unpredictably by Instagram's carousel preview — adjusting your source page dimensions first avoids this.

**Overloading each slide with text.** What reads comfortably as a paragraph on a report page often needs to be cut down to a headline and one or two lines per carousel slide.

## Frequently asked questions

**What image resolution should I export at?** Higher resolution is generally safer, since Instagram will compress images on upload regardless — exporting at a higher quality setting gives the platform more to work with before its own compression kicks in.

**Can I convert just a few pages instead of the whole document?** Yes. First use [Split PDF](/split-pdf) to select the pages or ranges you want, then convert that new PDF to JPG. This avoids exporting unrelated pages.

**Do I need special software to build the PDF in the first place?** No — the source document can come from Word, Google Slides, Canva, or any tool that exports to PDF; the conversion step itself is what turns it into individual, uploadable images.

This workflow works well specifically because it lets you write and design once, in a familiar document format, and get a second useful format out of the same effort.

## Example: a six-page guide with four carousel slides

If pages 2–5 contain the useful material, enter 2–5 in [Split PDF](/split-pdf). Open the resulting four-page PDF in [PDF to JPG](/pdf-to-jpg), choose a target resolution such as 216 DPI, download and extract the ZIP, then review the four numbered images in order. Rendering may be limited by device memory; crop or resize to the desired aspect ratio separately if needed.`
  },
  {
    slug: "pdf-workflow-for-freelancers-remote-work",
    title: "A Practical PDF Workflow for Freelancers and Remote Workers",
    excerpt: "Contracts, invoices, proposals, and client deliverables — here's how independent workers can manage the PDF side of running a business.",
    category: "productivity",
    tags: ["freelancers", "remote work", "workflow", "invoices"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-15",
    content: `## The paperwork side of freelancing nobody warns you about

Freelancing and remote contract work come with a surprising amount of document handling: sending proposals, signing contracts, invoicing clients, protecting sensitive deliverables, and keeping records organized without the benefit of a company IT department or shared file system to lean on. Most of this paperwork ends up as PDFs, since it's the format both sides can trust to look the same regardless of what software or device they're using.

Here's a practical, tool-by-tool workflow that covers the most common situations independent workers run into.

## Sending a proposal or quote

Draft your proposal in whatever tool you're comfortable with — Word, Google Docs, or a design tool — then convert the final version using [Word to PDF](/word-to-pdf). This locks your formatting so it looks identical whether your client opens it on a laptop, a tablet, or a phone, and prevents accidental edits to your pricing or terms.

## Getting a contract signed

Once a client agrees to terms, send the contract as a PDF and let them sign it directly using [Sign PDF](/sign-pdf) — no printer or scanner required on either end. If you're sending it yourself first, add your own signature the same way, then send it along for the client's signature.

## Assembling a client deliverable packet

If a project wraps up with multiple files — a final report, supporting appendices, a signed sign-off form — combine them into one clean package using [Merge PDF](/merge-pdf) rather than sending a scattered handful of separate attachments. A single well-ordered file feels more professional and is easier for a client to file away.

## Managing file sizes for email

Design files, screenshots, and image-heavy reports can balloon well past typical email attachment limits. Before sending, run any oversized deliverable through [Compress PDF](/compress-pdf) — this is especially useful for client work involving photography, mockups, or scanned reference material.

## Protecting sensitive deliverables

If you're sending something that shouldn't be forwarded freely — pricing details meant for one specific client, a draft that isn't ready for wider circulation, or any document containing personal information — add a password with [Protect PDF](/protect-pdf) and share the password through a separate channel (like a text message rather than the same email).

## Invoicing and record-keeping

If you build invoices in a spreadsheet, convert the finished invoice to PDF using [Excel to PDF](/excel-to-pdf) before sending, so the layout and totals can't be accidentally altered by the client's own spreadsheet software when they open it. Keep a running archive of sent invoices as PDFs, organized by month or client, for easier bookkeeping and tax season.

## Handling scanned paperwork

Freelancers still occasionally deal with physical paperwork — a signed vendor agreement, a printed receipt for expenses. Photograph or scan it, then use [JPG to PDF](/jpg-to-pdf) to turn it into a proper document, and [OCR PDF](/ocr-pdf) if you'll need to search or copy text from it later (useful for expense receipts you'll want to reference during tax preparation).

## Building a simple document routine

A lightweight but consistent system prevents the scattered-files problem that tends to creep in over time:

1. **Name files consistently** — client name, document type, and date works well (e.g., "Acme-Contract-2026-09").
2. **Keep a dedicated folder per client**, separating proposals, contracts, invoices, and deliverables.
3. **Compress before archiving** large files you don't need to keep at full resolution long-term.
4. **Password-protect anything financial** before it sits in a shared or cloud-synced folder long-term.

## Common mistakes to avoid

**Sending a Word document instead of a PDF for anything client-facing.** Word documents can shift formatting depending on the software and fonts installed on the recipient's device — PDF avoids this entirely.

**Skipping compression on image-heavy deliverables**, leading to bounced emails or frustratingly slow uploads to client portals.

**Reusing the same password across every protected document.** If one password is ever compromised, every protected file sharing it becomes vulnerable — vary passwords for genuinely sensitive material.

## Frequently asked questions

**Do I need paid software to manage all of this?** No — every step described here can be done with free, browser-based tools that don't require installing anything or paying for a subscription.

**Is it safe to handle client contracts and financial documents in a browser tool?** As long as the tool processes files locally rather than uploading them to a server, your documents never leave your own device during the process.

**How should I keep records for tax purposes?** Keeping PDFs of invoices and receipts organized by year, in clearly labeled folders, is generally sufficient — check with a tax professional for specifics relevant to your situation and location.

None of this requires expensive software or a steep learning curve — just a handful of the right tools applied consistently as documents move through your freelance workflow.`
  },
  {
    slug: "how-to-scan-documents-with-phone-to-pdf",
    title: "How to Scan a Document With Your Phone and Save It as a PDF",
    excerpt: "Skip the scanner. Here's how to turn a photo of a paper document into a clean, properly oriented PDF using just your phone's camera.",
    category: "tutorials",
    tags: ["scan to pdf", "mobile scanning", "jpg to pdf", "phone"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-16",
    content: `## Your phone is already a decent scanner

Dedicated flatbed scanners have mostly disappeared from homes and small offices, and for good reason — a modern phone camera captures more than enough detail to turn a paper document into a usable digital copy. The trick is knowing how to photograph it properly and how to turn that photo into an actual, shareable PDF rather than leaving it as a loose image buried in your camera roll.

## Getting a clean photo first

Before any conversion happens, the quality of your source photo determines everything downstream. A few basics make a big difference:

1. **Use natural, even lighting.** Position yourself near a window rather than using direct flash, which tends to create a bright glare spot in the middle of the page.
2. **Shoot from directly above**, not at an angle. An angled shot distorts the rectangle of the page into a trapezoid, making the text harder to read and the file look unprofessional.
3. **Use a plain, contrasting background.** A dark desk under a white page (or vice versa) makes it much easier to distinguish the page edges.
4. **Fill the frame with the page**, leaving just a small margin, so you're capturing maximum detail rather than a small page surrounded by wasted background.
5. **Hold steady or brace your phone** to avoid motion blur, especially in lower light.

## Converting your photo into a PDF

Once you have a clear photo (or several, for a multi-page document):

1. **Upload your images to [JPG to PDF](/jpg-to-pdf).**
2. **Arrange them in the correct order** if you're combining multiple pages into a single document.
3. **Convert.** Each photo becomes one page of a single, properly ordered PDF file, ready to email, upload, or archive.

## Making scanned text searchable

A photo-based PDF looks like a document but is still, technically, just an image — you can't select or search the text yet. If you'll need to search for specific text later, copy a quote, or make the file accessible to screen readers, run it through [OCR PDF](/ocr-pdf) after conversion. This adds an invisible, selectable text layer underneath the image without changing how the page looks.

## Handling multi-page documents

For anything longer than a single page, photograph each page individually rather than trying to capture two pages in one shot (which usually distorts the page in the middle of the spread). Keep your photos in order as you take them — most phone camera apps default to a chronological gallery, which makes reassembling the correct page order in [JPG to PDF](/jpg-to-pdf) straightforward.

## Tips for professional-looking results

- **Straighten crooked photos before converting**, either using your phone's built-in cropping tool or a photo editor, so the final PDF pages look properly aligned rather than slightly rotated.
- **Crop out background clutter** — the desk, your hand, a stray pen — so only the document itself appears in the final image.
- **Check readability at actual size** before sending. Zoom into the exported PDF at 100% and confirm small text (like a phone number or a date) is still legible, not just readable when zoomed in unnaturally far.
- **Compress the final PDF** with [Compress PDF](/compress-pdf) if you photographed at very high resolution and the resulting file is larger than necessary for its purpose.

## Common mistakes to avoid

**Photographing at a steep angle**, which distorts the page shape and can make edge text harder to read.

**Relying on flash**, which frequently creates a glare spot directly over the part of the page you most need to read.

**Forgetting to check page order** before finalizing a multi-page scan — reordering after the fact means starting the conversion over.

**Skipping OCR when the text will actually need to be searched or copied later** — it's a fast additional step that saves real frustration down the line.

## Frequently asked questions

**Is a phone photo good enough quality for official documents?** For most everyday purposes — expense receipts, personal records, informal submissions — yes. For documents with strict legibility or formatting requirements, a proper flatbed scanner (or a dedicated scanning app with edge-detection) may give more consistent results.

**Can I combine photos taken on different days into one PDF?** Yes — as long as the individual image files are available, they can be combined into a single ordered PDF regardless of when each was captured.

**Do I need a dedicated scanning app, or is the regular camera app enough?** The regular camera app works fine as long as you follow good lighting and angle practices — a dedicated scanning app can help with automatic edge detection and cropping, but isn't strictly necessary.

With a bit of attention to lighting and angle, a phone photo turned into a PDF holds up perfectly well for the vast majority of everyday document needs.`
  },
  {
    slug: "formatting-resume-pdf-for-ats",
    title: "How to Format a Resume PDF That Passes ATS Screening",
    excerpt: "Applicant tracking systems parse resumes automatically before a human ever sees them. Here's how to make sure your PDF resume reads correctly.",
    category: "productivity",
    tags: ["resume", "ats", "job search", "pdf tips"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-17",
    content: `## What an ATS actually does with your resume

Before a recruiter ever opens your resume, it typically passes through an Applicant Tracking System (ATS) — software that extracts your text, organizes it into fields (name, experience, education, skills), and sometimes ranks candidates by keyword relevance to the job description. If your resume's underlying text doesn't extract cleanly, the ATS may misread your work history, skip sections entirely, or garble your contact information, regardless of how good your resume looks visually to a human reader.

This is purely a text-extraction problem — it has nothing to do with how talented or qualified you are, and everything to do with whether the document's structure is machine-readable.

## Why some PDFs parse badly

**Text placed inside images or graphics.** If your resume was built with heavy visual design — icons, graphic section headers, or a sidebar built as a design element — some of that content may not extract as actual text at all.

**Multi-column layouts.** ATS parsers often read left-to-right, top-to-bottom, in a single stream. A two-column resume (common in many modern templates) can cause the parser to jumble content from both columns together out of order — mixing your job titles from the left column with dates from the right column, for instance.

**Tables used for layout.** Some resume templates use invisible tables to align content. Depending on the parser, this can extract in an unpredictable order, or skip cells entirely.

**Unusual fonts or special characters.** Decorative fonts, especially for section headings, occasionally fail to extract as readable text.

## How to check if your resume extracts cleanly

Open your finished resume PDF and try selecting all the text with your cursor, then copy and paste it into a plain text editor (like Notepad or TextEdit). Read through what pastes out:

- Does your work history appear in the correct chronological order?
- Are your job titles, companies, and dates staying together as expected, or jumbled?
- Is your contact information (email, phone) intact and correctly formatted?

If the pasted text is a confusing jumble, an ATS is likely to have the same trouble.

## Building an ATS-friendly resume

1. **Use a single-column layout** for the core content, even if a two-column design looks more visually appealing — this is the single biggest factor in reliable parsing.
2. **Use standard section headings** ("Experience," "Education," "Skills") rather than creative alternatives that a parser might not recognize.
3. **Avoid placing critical information inside graphics**, icon-based sections, or text boxes layered over images.
4. **Stick to standard, widely available fonts** for body text.
5. **Convert your finished document to PDF** using [Word to PDF](/word-to-pdf) rather than saving an image-based export, which preserves the underlying text layer that an ATS needs to read.

## Testing your final PDF

After converting, do the copy-paste test described above one more time on the actual exported PDF, not just the source Word document — the conversion step itself can occasionally introduce its own formatting quirks. If anything looks wrong, adjust the source document and reconvert.

## Balancing ATS-friendliness with visual design

It's a fair concern that a plain, single-column resume feels less distinctive than a beautifully designed two-column template. A reasonable middle ground many job seekers use is keeping the core content — job titles, dates, descriptions — in a clean single-column structure, while allowing modest visual polish (a subtle color accent, a clean font choice, tasteful spacing) that doesn't interfere with text extraction.

## Common mistakes to avoid

**Assuming a resume that looks great on screen will parse the same way.** Visual appearance and machine-readability are separate things — always test extraction specifically, not just visual proofreading.

**Using a scanned or photographed resume.** Without a real text layer, an ATS can't read a scanned resume at all; if you must submit a scanned document for some reason, run it through [OCR PDF](/ocr-pdf) first.

**Overloading with graphics and icons** to signal "designed resume," at the direct cost of ATS compatibility.

## Frequently asked questions

**Do all companies use an ATS?** Most mid-size and larger companies use some form of applicant tracking software; smaller companies and direct-to-hiring-manager applications are more likely to be read purely by a human.

**Is a plain-text resume always safer than a PDF?** PDF is generally preferred and expected by most systems today, as long as the underlying text extracts cleanly — a well-built single-column PDF resume is both ATS-friendly and professional-looking to a human reader.

**Should I include a headshot photo?** Many ATS-friendly resume conventions, especially in the U.S., recommend against a photo, both for parsing reliability and hiring-bias considerations — norms vary by country and industry, so it's worth checking regional expectations.

A resume that's both visually clean and structurally simple gives you the best odds of clearing the automated first hurdle and actually reaching a human reader.`
  },
  {
    slug: "preparing-pdf-for-professional-printing",
    title: "How to Prepare a PDF for Professional Printing",
    excerpt: "Print shops have specific requirements around color mode, bleed, and resolution that a normal 'export to PDF' doesn't account for.",
    category: "pdf-tips",
    tags: ["print pdf", "professional printing", "pdf tips", "design"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-18",
    content: `## Why "it looks fine on my screen" isn't enough

A PDF that looks perfect on your laptop can come back from a professional print shop with washed-out colors, text or images cut off at the edges, or blurry photos — not because anything went wrong at the print shop, but because screen design and print production have different technical requirements that a standard "Save as PDF" doesn't automatically account for.

## Color mode: RGB vs. CMYK

Screens display color by combining red, green, and blue light (RGB). Commercial printers, by contrast, lay down four ink colors — cyan, magenta, yellow, and black (CMYK). Some vivid colors that display beautifully in RGB simply can't be reproduced with CMYK inks and will shift noticeably once printed — bright blues and neon greens are common examples.

If your design software supports it, set your document's color mode to CMYK before exporting to PDF for print, rather than leaving it in RGB and hoping for the best. Many print shops will convert RGB files automatically, but you get more predictable results by converting deliberately yourself and reviewing the color shift beforehand.

## Resolution: what "300 DPI" actually means

Screen images typically only need 72–150 DPI (dots per inch) to look sharp, because that matches typical screen pixel density. Print requires substantially higher resolution — 300 DPI is the standard target — because a printed page has no forgiving backlight or pixel smoothing to hide low resolution. An image that looks perfectly crisp on your monitor can print visibly blurry or pixelated if its actual resolution is too low for its printed size.

Check your images' resolution at their *final printed size*, not their resolution as originally captured — a high-resolution photo shrunk to fit a business card is fine, but an image stretched larger than its native resolution supports will look soft no matter what.

## Bleed and safe margins

If your design includes any color or image that should run all the way to the edge of the page, printers require "bleed" — extra artwork extending beyond the final trim line, typically an extra 1/8 inch (3mm) on each edge. Without bleed, tiny misalignments in the physical cutting process can leave a thin white sliver along the edge where the color was supposed to reach.

Similarly, keep important text and logos within a "safe margin" well inside the trim edge, so nothing critical is at risk of being cut off if the trim shifts slightly.

## Fonts: embedding is essential

If your document's fonts aren't embedded in the exported PDF, the print shop's computer will substitute a different font for any it doesn't have installed — silently changing your entire layout, spacing, and sometimes even your page count. Always confirm your export settings embed all fonts used in the document; most modern design software does this automatically, but it's worth verifying rather than assuming.

## A practical pre-print checklist

1. **Confirm color mode** is CMYK (or check specifically what your print shop requests — some accept RGB and convert it themselves).
2. **Check image resolution** at final printed size — 300 DPI is the standard safe target.
3. **Add bleed** if any element touches the page edge.
4. **Keep critical content inside the safe margin.**
5. **Confirm fonts are embedded** in the final export.
6. **Flatten transparency and layered effects** if your print shop's software is older or doesn't fully support them — check their submission guidelines.
7. **Review page dimensions** match exactly what you ordered (a standard flyer size, a specific booklet trim size, etc.).

## Common mistakes to avoid

**Exporting straight from a screen-oriented design without adjusting resolution.** Web-optimized images are usually far below the resolution needed for quality printing.

**Forgetting bleed on full-color-edge designs.** This is one of the most common reasons a design comes back from print with an unwanted thin white border.

**Sending an RGB file without checking with your print shop first.** Some shops handle the conversion for you; others expect CMYK delivered directly, and colors can shift unpredictably if this isn't clarified beforehand.

## Frequently asked questions

**Can I convert an existing RGB PDF to CMYK after the fact?** Color mode conversion is best done in the original design software before export, since converting an already-flattened PDF gives you less control over how individual colors shift.

**Do I need bleed for every document, even a simple internal report?** No — bleed only matters when a design element (color, image, or graphic) runs to the very edge of the page. A standard text document with white margins doesn't need it.

**What file size should I expect for a print-ready PDF?** Print-ready files, especially with 300 DPI images, are typically much larger than screen-optimized versions — this is expected and appropriate for print quality, so don't compress a print-ready file the same way you would a file meant for email.

A little preparation before sending a file to print avoids the frustrating and costly experience of a finished print job that doesn't match what you expected on screen.`
  },
  {
    slug: "common-pdf-error-messages-explained",
    title: "How to Fix PDF Errors When a File Won’t Open or Upload",
    excerpt: "Troubleshoot a damaged PDF, insufficient image data, missing fonts or an upload rejection. Check the file before deciding whether repair will help.",
    category: "pdf-tips",
    tags: ["pdf errors", "troubleshooting", "corrupted pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-19",
    updatedAt: "2026-12-16",
    content: `Make a copy before changing anything. Check the file size first. A zero-byte download contains no document to repair, so download it again or ask the sender to resend it.

## Which check should you try first?

- **It opens on your laptop but the portal rejects it.** Check the portal’s file size, version and password rules. The [PDF version checker](/edit-pdf-metadata) shows the version without changing your document. Use [Compress PDF](/compress-pdf) only for a size problem.
- **It opens in one viewer but fails in another.** Try a current desktop reader and check the first and last pages. If it is a form, confirm the filled values are visible.
- **It stops partway through.** Compare the page count with the original. A missing last page after download is a reason to fetch a fresh copy before attempting repair.
- **Neither viewer opens the file.** If a fresh copy also fails, try [Repair PDF](/repair-pdf) on a duplicate. This can rewrite some readable PDF structures. It cannot recreate missing bytes.

## "This file is damaged and could not be repaired"

**What it usually means:** The file's internal structure — the index that tells a PDF reader where each page and object is located — is incomplete or corrupted. This most often happens when a download was interrupted partway through, an email attachment got corrupted in transit, or a file transfer was cut off before finishing.

**What to try:**
- Re-download or re-request the file if possible — a fresh, complete copy resolves this instantly if the original download was simply incomplete.
- If you only have the damaged copy, try opening it with a different PDF viewer, since some readers are more tolerant of minor structural issues than others.
- Try [Repair PDF](/repair-pdf) on a copy if the file is from a trusted source. It attempts to parse and re-save the structure; missing data cannot be recovered and success is not guaranteed. If readable pages remain, [PDF to Word](/pdf-to-word) may help recover selectable text or page images.

## "Insufficient data for an image"

**What it usually means:** One or more images embedded in the PDF are incomplete — the file references image data that doesn't fully exist, usually because the original export or save process was interrupted.

**What to try:**
- Ask the sender to re-export and re-send the file, since this error typically originates from a flawed export rather than something on your end.
- If re-obtaining the original isn't possible, some pages may still open normally even if a specific image fails — try navigating page by page rather than assuming the entire file is unusable.

## "Cannot open this document because it may be damaged, or the required font is not available"

**What it usually means:** Rather than actual corruption, this often points to a font embedding issue — the PDF references a font that isn't embedded in the file and also isn't installed on your system.

**What to try:**
- Open the file on a different device, since a different computer might already have the required font installed.
- Ask the sender to re-export with fonts embedded, if they created the original file.

## "Password required" on a file you don't remember protecting

**What it usually means:** Either the file genuinely has a password you'll need to obtain from whoever sent it, or — less commonly — some PDF creation tools apply a default owner-level restriction password even when the document wasn't intentionally "protected" by the sender.

**What to try:**
- Confirm with the sender whether a password was intentionally applied and ask for it directly.
- If you're the original creator and simply lost track of your own password, unfortunately there's no reliable, safe way to bypass forgotten encryption — this is by design, since the entire purpose of encryption is that it can't be casually removed without the correct password.

## "The file is too large to open" or the app freezes/crashes

**What it usually means:** Very large files — often ones packed with high-resolution images or hundreds of pages — can exceed what some viewers, especially mobile or web-based ones, can comfortably handle.

**What to try:**
- Run the file through [Compress PDF](/compress-pdf) to reduce its size, which often resolves performance issues even if the file technically "works" at its original size.
- Try [Split PDF](/split-pdf) to break an extremely long document into smaller sections if you only need to work with part of it at a time.

## General troubleshooting principles

1. **Try a different viewer before assuming the file is unusable** — different PDF readers have different tolerance for minor structural issues.
2. **Ask for a fresh copy when possible** — many of these errors originate from a flawed export or an interrupted transfer, and a clean re-export resolves them instantly.
3. **Isolate the problem page if the file is large** — sometimes only one page or image is actually broken, and the rest of the document is perfectly fine.
4. **Don't assume "damaged" always means unrecoverable** — running a file through an unrelated conversion tool sometimes succeeds where the original viewer failed, since different engines parse the file structure differently.

## Frequently asked questions

**Can a corrupted PDF spread damage to other files?** No — PDF corruption is contained to the individual file itself and doesn't affect other documents on your device.

**Is it safe to try opening a "damaged" PDF from an unknown source?** Use the same caution you would with any unexpected file — a "damaged" error from an untrusted source could occasionally indicate something other than innocent corruption, so verify the sender before troubleshooting further.

**Why does the same file open fine on one device but not another?** This is usually a font availability or viewer-version difference — the file itself isn't necessarily different, just how each system interprets it.

Most PDF errors aren't actually a dead end — they're just a sign that a different tool or approach is needed to get at the readable content underneath.

## Quick troubleshooting tools

Use [Unlock PDF](/unlock-pdf) only when you know the password and are authorized to remove it. Use [Compress PDF](/compress-pdf) for an otherwise readable file that is too large, or [Split PDF](/split-pdf) to work with a smaller page range. Keep the original and compare the exported pages. If a file is incomplete, ask the sender for a fresh copy rather than repeatedly trying conversions.`
  },
  {
    slug: "convert-pdf-to-google-docs-sheets",
    title: "How to Move a PDF Into Google Docs or Google Sheets",
    excerpt: "Get a PDF's content into an editable Google Workspace file for collaborative editing, without the formatting falling apart.",
    category: "tutorials",
    tags: ["google docs", "google sheets", "pdf to word", "collaboration"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-20",
    content: `## Why go from PDF to Google Docs at all

PDFs are locked by design — that's their whole purpose. But sometimes you need to collaboratively edit content that only exists as a PDF: a contract template a colleague needs to tweak, an old report that needs updating, or a document a client sent that your team now needs to build on together in real time. Google Docs and Sheets are natural destinations for that kind of collaborative work, but getting content there cleanly takes an extra step.

## Moving text-based content into Google Docs

1. **Convert the PDF to Word format first**, using [PDF to Word](/pdf-to-word). This step does the real work of turning locked PDF content into an editable document structure — paragraphs, headings, and basic formatting.
2. **Upload the resulting .docx file to Google Drive.**
3. **Open it with Google Docs.** Google Drive automatically offers to open .docx files in Docs, converting the format on the fly.
4. **Review the formatting.** Complex layouts — multi-column text, unusual fonts, or heavily designed pages — may need manual cleanup after this conversion, since Google Docs' formatting engine doesn't perfectly match either the original PDF or the intermediate Word file in every case.

## Moving tabular data into Google Sheets

1. **Convert the PDF to Excel format**, using [PDF to Excel](/pdf-to-excel), which is specifically built to recognize table structures rather than flowing text.
2. **Upload the resulting .xlsx file to Google Drive.**
3. **Open it with Google Sheets**, which converts the spreadsheet format automatically.
4. **Check the extracted data against the original PDF**, especially for merged cells, currency formatting, or multi-line cell content, which occasionally need minor manual correction after extraction.

## Why the two-step process works better than a direct upload

You might wonder why you can't just upload a PDF straight to Google Drive and open it as a Doc or Sheet. Google Drive can technically attempt this, but its built-in PDF-to-editable conversion is fairly basic — it works reasonably for very simple, text-only documents but tends to struggle with tables, multi-column layouts, and image-heavy pages. Going through a dedicated PDF-to-Word or PDF-to-Excel conversion first, which is purpose-built for structural extraction, generally produces a cleaner starting point before Google Workspace takes over.

## Tips for a smoother conversion

- **Start with a text-based PDF, not a scan.** If the source document is a scanned image, run it through [OCR PDF](/ocr-pdf) before converting to Word or Excel, so there's actual text to extract in the first place.
- **Expect to redo complex formatting.** Multi-column newsletters, heavily designed brochures, and pages with overlapping text boxes rarely survive any PDF-to-editable conversion perfectly — budget time for manual touch-ups on visually complex source material.
- **Convert one section at a time for very long documents**, if only part of a large report needs to move into Google Docs, using [Split PDF](/split-pdf) first to isolate the relevant pages.

## Common mistakes to avoid

**Assuming the conversion will be pixel-perfect.** PDF-to-editable conversion reconstructs content and approximate formatting, but visually complex source documents will need some manual review — this is a starting point for editing, not a flawless clone.

**Skipping OCR on scanned source material.** Without it, the extraction has no actual text to work with, and the conversion will produce an empty or garbled result.

**Converting tabular data with the text-focused tool instead of the table-focused one.** Use [PDF to Excel](/pdf-to-excel) specifically for tables — a general text conversion often loses the row/column structure that makes a table useful in Sheets.

## Frequently asked questions

**Will my images carry over into Google Docs?** Generally yes, though positioning may shift slightly depending on how the original PDF and Word conversion handled image placement relative to surrounding text.

**Is this process safe for confidential documents?** As long as you use browser-based conversion tools that don't upload your file to a third-party server, your document only leaves your device when you deliberately choose to upload the converted file to your own Google Drive.

**What if my PDF is mostly images with captions, not real text or tables?** For image-heavy documents, a direct PDF-to-Word conversion may not produce much genuinely editable content — in that case, it's often more practical to manually recreate the relevant sections directly in Google Docs.

Going through an intermediate Word or Excel conversion, rather than relying on Google Drive's built-in PDF handling, is usually the difference between a usable starting draft and a frustrating mess to untangle.`
  },
  {
    slug: "pdf-version-differences-explained",
    title: "PDF 1.4 vs 1.7 vs 2.0 and How to Check Your Version",
    excerpt: "Check your PDF version in your browser, compare 1.4, 1.7 and 2.0, and find out what to do when an upload portal rejects a document.",
    category: "pdf-tips",
    tags: ["pdf versions", "pdf format", "technical"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-21",
    updatedAt: "2026-12-16",
    content: `If a portal requests PDF 1.7 or earlier, check the document before trying to shrink it. A 120 KB file can still declare PDF 2.0, and compressing it may leave the version unchanged.

## Check the version without changing the file

1. Open the [PDF version checker](/edit-pdf-metadata) and choose your PDF. The check runs on your device.
2. Read **PDF version** above the title and author fields. You can close the tool now. Saving a copy may rewrite the file.
3. If two numbers appear, the first comes from the file header and the other from the document catalog. For example, a PDF that began as 1.4 can declare 1.7 in its catalog after an update. The checker reports the higher declaration.

You can also look for the PDF version under Document Properties in a desktop reader. A declaration is a useful clue, but only a format validator can verify conformance to a particular standard.

## Which version do you need?

- **PDF 1.4** introduced transparency. If a print service specifically asks for 1.4, check the shadows and transparent artwork in the exported proof.
- **PDF 1.7** became the basis for ISO 32000-1. If your application form asks for 1.7 or lower, check whether it also has a size limit or prohibits passwords.
- **PDF 2.0** is specified in ISO 32000-2. An older upload service may reject a 2.0 file even when your browser displays it correctly.

A higher version number tells you nothing about the sharpness of a scan. A 1.4 file can have clearer text and larger images than a 2.0 file.

## When a portal rejects the PDF

Suppose a scholarship site requires **PDF 1.7 or earlier, up to 200 KB**. Your file is PDF 2.0 and 160 KB. It meets the size limit, so changing image quality would address the wrong problem.

Open the original document in the program that made it. Look for PDF export settings called Compatibility or PDF version, choose an accepted version, then export a new copy. If that option is missing, ask the sender for a compatible export. Renaming the file or changing the version label alone cannot convert its features.

Check the new copy again. If it is now 230 KB, try [Compress PDF](/compress-pdf), then recheck both the version and size. Confirm you can still select the text and see all required fields.

## What if the instructions say PDF/A?

PDF/A is a family of archival standards with extra requirements. A file reporting PDF 1.7 does not automatically qualify as PDF/A. Use a PDF/A export setting and a validator that supports the profile requested by the recipient. Read [how PDF/A differs from a regular PDF](/blog/what-is-pdf-a-archiving).

For technical details, the PDF Association documents [how the file header and catalog identify the version](https://pdf-issues.pdfa.org/32000-2-2020/clause07.html).`
  },
  {
    slug: "how-to-batch-process-multiple-pdfs",
    title: "How to Batch Process Multiple PDFs at Once",
    excerpt: "Compressing, converting, or watermarking dozens of files one at a time wastes hours. Here's how to handle them efficiently in bulk.",
    category: "productivity",
    tags: ["batch processing", "compress pdf", "workflow", "productivity"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-22",
    updatedAt: "2026-12-16",
    content: `First decide whether you need one combined file or separate outputs. [Merge PDF](/merge-pdf) accepts several documents and produces one PDF. [Compress PDF](/compress-pdf) works on one document at a time. If ten customers each need their own smaller invoice, keep those invoices separate.

For ten separate outputs, create an Originals folder and an Exports folder. Try the largest scan and a small text invoice first. Check the legibility of the scan and confirm that the invoice number is still searchable before using those settings on the rest.

## Which tasks are good candidates for batching

**Compression** is one of the most common batch needs — a folder of scanned documents or image-heavy reports that all need to shrink to a manageable size before archiving or uploading.

**Format conversion** — turning a batch of Word documents into PDFs, or a set of scanned JPGs into individual PDF files — is another frequent bulk task, especially at the end of a project when multiple deliverables need to move into a consistent final format together.

**Watermarking or branding** — applying the same "Confidential" stamp or company logo across every page of every document in a set — benefits enormously from a repeatable process rather than manual, one-off placement.

## A practical approach to handling multiple files

1. **Group files by the operation they need**, not just by project or client. If ten files need compression and five need conversion, handle them as two separate batches rather than mixing operations.
2. **Process similar files together.** Files of a similar type and size tend to respond predictably to the same settings — a batch of scanned receipts compressed at the same setting will produce more consistent, predictable results than mixing wildly different document types in one pass.
3. **Use consistent settings across a batch.** If you're compressing a folder of scanned documents, use the same compression tier for all of them rather than tweaking settings file by file, unless individual files clearly need different treatment.
4. **Spot-check a sample before assuming the whole batch is correct.** Open a few processed files from different points in the batch to confirm quality and formatting held up as expected, rather than assuming uniform success across every file.

## Organizing before you process

A little upfront organization saves confusion later:

- **Rename files with a consistent pattern** before processing (client name, document type, date) so the processed versions are easy to identify and file away afterward.
- **Separate files that need different treatment** into distinct folders — for instance, keep image-heavy scans separate from simple text documents if they'll need different compression levels for the best result.
- **Keep a backup of your originals** before batch processing, especially for irreversible operations like compression, so you can always start over with a fresh copy if a setting doesn't produce the result you expected.

## Common mistakes to avoid

**Applying the same aggressive setting to every file regardless of content.** A high compression setting appropriate for a scanned document might unnecessarily degrade a file that's mostly clean vector text and could have stayed at a lighter setting.

**Skipping the spot-check step.** It's tempting to process a large batch and move on immediately, but a quick review of a handful of results catches systemic issues (like an unexpectedly applied setting) before they affect an entire client deliverable.

**Losing track of which files have already been processed**, especially with large batches — a clear naming or foldering convention prevents accidentally processing the same file twice or missing one entirely.

## Frequently asked questions

**Is batch processing safe for confidential documents?** As long as the processing happens locally in your browser rather than uploading files to a third-party server, batch operations carry the same privacy profile as processing a single file — nothing about doing many files at once inherently changes that.

**Should every file in a batch use identical settings?** Not necessarily — group files by similarity first (same document type, similar starting file size) so that a shared setting genuinely makes sense for that particular group, rather than forcing every file in a large, varied batch through identical treatment.

**What's the fastest way to process a large batch of scanned documents?** Compress first if file size is the priority, or run OCR first if searchability matters more than size — doing both in the right order (OCR before compression, generally) avoids having to reprocess a file twice.

Treating batch work as its own deliberate workflow, rather than just repeating single-file steps many times, is what actually saves the hours that add up when you're handling PDFs regularly at volume.`
  },
  {
    slug: "pdf-workflow-for-legal-professionals-bates-numbering",
    title: "PDF Workflow for Legal Professionals: Organizing Exhibits and Bates Numbering",
    excerpt: "Legal document sets require precise organization and sequential numbering. Here's a practical approach to managing exhibits, filings, and discovery documents as PDFs.",
    category: "productivity",
    tags: ["legal", "bates numbering", "exhibits", "organize pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-23",
    content: `## Why legal document handling has its own conventions

Legal work involves document volumes and precision requirements that most other fields don't encounter. A single case can generate hundreds or thousands of pages across contracts, correspondence, filings, and discovery material — and every page often needs to be individually referenceable, in a fixed and permanent order, because a specific page might be cited by number in a court filing, a deposition transcript, or opposing counsel's correspondence months or years later.

## What Bates numbering actually is

Bates numbering (sometimes called Bates stamping) is the practice of applying a unique, sequential identifier to every page of a document set — typically a combination of letters and numbers, such as "SMITH-000001," incrementing by one on every subsequent page across the entire collection, regardless of how many separate original documents make up that collection.

The purpose is straightforward but critical: once applied, any page can be referenced unambiguously by a single identifier, in any future correspondence, filing, or testimony, without confusion about which specific document or page is being discussed.

## Building a Bates-numbered set

1. **Assemble the full document set first.** Before applying any numbering, gather every document that belongs in the set and confirm they're in the correct final order — reordering after numbering has already been applied means starting over, since the numbers are meant to be permanent and sequential.
2. **Merge into a single working file, or keep as an ordered set**, depending on your specific workflow and the requirements of the court, agency, or opposing counsel you're working with. Use [Merge PDF](/merge-pdf) if a combined file is appropriate for your situation.
3. **Apply sequential numbering** to every page, typically in a corner (bottom-right is a common convention), using a consistent prefix that identifies the case or party.
4. **Double-check the sequence has no gaps or duplicates** before finalizing and distributing — a Bates sequence with an error undermines the entire purpose of the system.

## Organizing exhibits

Exhibits typically need to be clearly separated and labeled, often with a cover or divider page identifying each exhibit by letter or number, in addition to their Bates-stamped page range. A clean approach:

1. **Keep each exhibit as its own file** while assembling the overall packet, using [Rearrange PDF Pages](/rearrange-pdf-pages) to arrange the sequence visually before combining.
2. **Insert clear divider pages** between exhibits, labeled distinctly, before applying Bates numbering across the full assembled set.
3. **Maintain a separate index** (often a simple table) cross-referencing exhibit labels to their Bates page ranges, so anyone reviewing the set later can quickly locate a specific exhibit.

## Redacting privileged or sensitive material

Legal document sets frequently require redacting privileged communications, personal identifying information, or other protected content before production to opposing parties. This requires true redaction — permanently removing the underlying text, not just visually covering it with a black box, since covered-but-not-removed text can potentially still be extracted by anyone who receives the file. Redaction should always happen on a working copy, with the original unredacted version preserved separately and securely.

## Protecting the final production set

Once a document set is finalized, applying a password and restricted permissions with [Protect PDF](/protect-pdf) helps ensure the set can't be inadvertently altered after distribution — an important consideration when a specific, fixed version of a document set may later need to be authenticated as exactly what was produced on a given date.

## Common mistakes to avoid

**Applying Bates numbers before finalizing document order.** Any reordering after numbering has been applied breaks the sequential integrity that's the entire point of the system.

**Confusing visual redaction with true redaction.** A black box drawn over text in a basic editor often leaves the underlying text technically recoverable — always confirm a redaction tool genuinely removes the content rather than just visually obscuring it.

**Losing track of which version is the officially produced set** once multiple drafts or partial revisions have circulated — clear file naming and version control matter enormously in this context.

## Frequently asked questions

**Does Bates numbering need to start at 1 for every new case?** Numbering conventions and starting points are typically governed by firm practice or specific case requirements — consistency within a single case's document set matters more than any universal rule.

**Can Bates numbers be added to a document that already has page numbers?** Yes — Bates numbers are typically placed in a distinct location (often bottom-right) so they don't conflict with a document's original pagination, which may still be visible and relevant.

**Is it safe to process confidential legal documents with browser-based tools?** Only if the tool processes files entirely locally without uploading them to an external server — this is a meaningful consideration given the sensitivity and privilege concerns inherent in legal document handling.

A disciplined, consistent approach to assembly, numbering, and redaction is what keeps a large legal document set trustworthy and usable months or years after it was first produced.`
  },
  {
    slug: "can-you-stop-someone-from-screenshotting-a-pdf",
    title: "Can You Really Stop Someone From Screenshotting a PDF?",
    excerpt: "PDF protection tools can restrict copying and printing, but screenshot prevention has real technical limits. Here's an honest look at what's actually achievable.",
    category: "security",
    tags: ["protect pdf", "screenshot", "security", "privacy"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-24",
    updatedAt: "2026-12-01",
    content: `No ordinary PDF can reliably prevent all screenshots once a person is able to view its contents. You can discourage redistribution with [Add Watermark](/add-watermark-to-pdf) or restrict initial access with [Protect PDF](/protect-pdf), but neither guarantees screenshot prevention.

## The question worth asking honestly

If you're distributing a paid course, a confidential report, or proprietary research as a PDF, it's natural to wonder whether you can prevent someone from simply taking a screenshot of the page and sharing that image freely, bypassing whatever copy or print restrictions you've set. The honest, if slightly disappointing, answer is: not completely — and understanding exactly why helps you set realistic expectations and choose a sensible layer of protection rather than chasing an impossible guarantee.

## Why screenshot prevention has a fundamental limit

Any protection a PDF format itself can offer — restricting copy-paste, disabling printing, requiring a password — operates at the level of the file and the software reading it. A screenshot, by contrast, captures whatever is being displayed on the screen at the operating system level, entirely outside the PDF viewer's control. If a document can be displayed on a screen at all (and it has to be, for anyone to read it), that displayed image can, in principle, always be captured by a screenshot, a second camera pointed at the screen, or even screen-recording software.

This isn't a flaw specific to any particular tool — it's a fundamental limitation shared by every digital document format, streaming video service, and e-book platform. No PDF protection setting, no matter how sophisticated, can reach outside the software displaying the file to prevent the operating system or an external camera from capturing the screen.

## What PDF protection settings can meaningfully do

While screenshot prevention isn't achievable, several genuinely useful protections are:

**Restricting copy-paste of text**, making it meaningfully harder for someone to lift and reuse your exact wording, even if they could still retype it manually or screenshot it.

**Disabling printing**, which prevents casual, low-effort redistribution via a printed physical copy.

**Requiring a password to open the file**, which is the strongest practical layer — someone without the password can't view the content at all, screenshot or otherwise.

**Watermarking every page** with the recipient's name or a unique identifier, using [Watermark PDF](/add-watermark-to-pdf). This doesn't prevent a screenshot, but it does mean that if a screenshot or leaked copy surfaces later, it's traceable back to a specific recipient — which is often a stronger practical deterrent than trying (and failing) to prevent the screenshot in the first place.

## A realistic, layered approach

1. **Password-protect the file** with [Protect PDF](/protect-pdf), so only intended recipients can open it at all.
2. **Add a visible or subtle watermark** identifying the recipient, which discourages casual redistribution far more effectively than any technical restriction, since it introduces personal accountability.
3. **Restrict copy and print permissions** as an additional friction layer, understanding that this deters casual copying rather than determined bypassing.
4. **Consider what's genuinely at risk.** For most everyday confidential or paid content, the goal is discouraging casual redistribution, not defending against a determined, technically sophisticated adversary — calibrate your protection effort to the actual sensitivity and value of the content.

## Common misconceptions

**"A protected PDF is completely uncopyable."** No format can guarantee this, given that screenshots and photos of a screen exist entirely outside a PDF viewer's control.

**"If I can't fully prevent leaks, protection isn't worth applying."** Partial protection still meaningfully reduces casual, low-effort copying and redistribution, even though it can't stop a determined individual — most real-world leaks come from casual sharing, which reasonable friction genuinely discourages.

**"Watermarking is pointless since it doesn't stop screenshots."** Watermarking's value isn't prevention — it's traceability and deterrence, which changes people's behavior even without technically blocking the action.

## Frequently asked questions

**Does disabling printing also disable screenshots?** No — these are entirely separate mechanisms; printing restriction operates at the PDF-reader level, while screenshotting operates at the operating system level, outside the PDF viewer's reach.

**Are there specialized platforms that claim to prevent screenshots entirely?** Some platforms use techniques like requiring content to display only within a controlled app environment, but even these can typically still be defeated by an external camera photographing the screen — there's no fully screenshot-proof digital display method.

**What's the single most effective protection for genuinely sensitive content?** A password requirement combined with strict control over who receives that password is the strongest practical layer, since it controls access to the content at all, rather than trying to control what a legitimate viewer does with it once displayed.

Setting realistic expectations about what digital protection can and can't achieve leads to a much more effective strategy than chasing a screenshot-proof guarantee that doesn't exist for any format.

## Which LazyPDF tools can help?

[Protect PDF](/protect-pdf) adds an opening password; [Add Watermark](/add-watermark-to-pdf) adds a visible text overlay. These tools do not guarantee screenshot prevention or provide digital rights management. If you also flatten forms using [Flatten PDF](/flatten-pdf), remember that flattening does not encrypt a document or make it impossible to copy.`
  },
  {
    slug: "how-to-add-bookmarks-table-of-contents-pdf",
    title: "How to Add Bookmarks and a Table of Contents to a PDF",
    excerpt: "Turn a long PDF into an easily navigable document with clickable bookmarks, so readers can jump straight to the section they need.",
    category: "tutorials",
    tags: ["pdf bookmarks", "table of contents", "navigation", "organize pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-25",
    updatedAt: "2026-12-16",
    content: `## Why long PDFs need a navigation layer

A 60-page report, a product manual, or an academic thesis is genuinely difficult to navigate as a plain PDF — the reader is stuck scrolling or guessing page numbers to find the section they actually need. Bookmarks solve this by adding a clickable outline panel, similar to a table of contents, that lets a reader jump instantly to any section without hunting through the whole document.

This is different from simply printing a table of contents page inside the document itself. A printed contents page still requires manual scrolling to reach the referenced page. PDF bookmarks are a separate, interactive navigation panel built into the file, visible in the sidebar of most PDF viewers, that jumps the reader directly to the exact page with a single click.

## What good bookmark structure looks like

Effective bookmarks mirror the logical structure of your document, the same way a well-organized table of contents would:

- **Top-level bookmarks** for major sections or chapters
- **Nested sub-bookmarks** for subsections within each chapter, indented beneath their parent
- **Descriptive labels** that match your actual heading text, rather than generic labels like "Section 1"

A reader should be able to glance at the bookmark panel and understand the document's structure at a glance, the same way they'd scan a printed table of contents.

## How to add bookmarks to a PDF

If you have the original document, apply heading styles to the section titles. Use the PDF export setting that creates bookmarks from headings. For example, set each chapter as Heading 1 and each section as Heading 2, then expand the first chapter in the exported outline to check the hierarchy.

If you only have the PDF, use a PDF editor with a bookmark or outline panel. Open each destination page, add a bookmark, give it the heading’s name, and move it underneath its parent chapter. LazyPDF’s annotation editor does not currently create bookmarks.

After saving, close the document and open it again. Test the first, middle and last bookmarks, particularly if the document has a cover and Roman-numbered introductory pages.

## Building the source document with navigation in mind

If you're creating the document from scratch in Word or Google Docs, using proper heading styles (Heading 1, Heading 2, and so on) rather than just bold, larger text pays off here too — some conversion tools can automatically generate a starting bookmark structure from those heading styles when the file is exported to PDF with [Word to PDF](/word-to-pdf), giving you a solid foundation to refine rather than building bookmarks entirely from scratch afterward.

## When bookmarks are genuinely worth the effort

- **Reports and proposals** longer than roughly ten pages, where a reader is unlikely to read start to finish in one sitting.
- **Manuals and reference documents** that readers will repeatedly return to for specific information rather than reading linearly.
- **Academic papers and theses**, where readers commonly want to jump to a specific section, like the methodology or conclusion, without reading sequentially.
- **Contracts and legal documents**, where a bookmark linking directly to a specific clause or exhibit saves considerable time for anyone reviewing the document later.

## Common mistakes to avoid

**Over-bookmarking every minor subheading.** A bookmark panel with dozens of entries at every nesting level becomes as hard to scan as no bookmarks at all — reserve bookmarks for genuinely meaningful navigation points.

**Using vague or inconsistent labels.** A bookmark labeled "Part 2" is far less useful than one labeled with the actual section title a reader would recognize from the page itself.

**Forgetting to update bookmarks after reordering pages.** If you rearrange pages using [Rearrange PDF Pages](/rearrange-pdf-pages) after bookmarks are already in place, double-check that each bookmark still points to the correct page.

## Frequently asked questions

**Do bookmarks work the same way on mobile PDF viewers?** Most modern mobile PDF apps support a bookmark or outline panel, though the exact way it's accessed (often a sidebar icon) varies slightly by app.

**Can I add bookmarks to a PDF I didn't originally create?** Yes — bookmarks can be added to any PDF you have edit access to, regardless of what software originally created the file.

**Is a table of contents page still worth including alongside bookmarks?** Yes, particularly for printed copies of the document, where interactive bookmarks obviously aren't available — a printed contents page and interactive bookmarks serve complementary purposes for digital versus physical use.

A few minutes spent building a clear bookmark structure turns an intimidating wall of pages into a document readers can actually navigate confidently — a small effort that pays off every time someone opens the file looking for one specific thing.`
  }
];

export function getPost(slug: string) {
  return POSTS.find((p) => p.slug === slug);
}

export function getAuthor(slug: string) {
  return AUTHORS.find((a) => a.slug === slug);
}

export function getRelatedPosts(post: BlogPost, count = 3) {
  if (post.translationGroup) return [LANGUAGE_ANNOUNCEMENT, ...POSTS.filter(p=>p.category !== "languages" && !p.noindex).slice(0, Math.max(0,count-1))];
  return POSTS.filter((p) => p.slug !== post.slug && !p.translationGroup && !p.noindex)
    .sort((a, b) => {
      // Same category first, then by shared tags
      const aScore = (a.category === post.category ? 5 : 0) + a.tags.filter((t) => post.tags.includes(t)).length;
      const bScore = (b.category === post.category ? 5 : 0) + b.tags.filter((t) => post.tags.includes(t)).length;
      return bScore - aScore;
    })
    .slice(0, count);
}

/** Rough reading time in minutes (200 wpm). */
export function readingTime(md: string) {
  const words = md.split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

/** Extract H2 headings for a table of contents. */
export function extractHeadings(md: string) {
  return md
    .split("\n")
    .filter((l) => l.startsWith("## "))
    .map((l) => {
      const text = l.replace(/^##\s+/, "").trim();
      const id = text
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-");
      return { id, text };
    });
}
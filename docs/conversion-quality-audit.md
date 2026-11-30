# Conversion engine audit — 30 November 2026

Source-level review of the 46 ready tool routes and their shared implementations. Six additional registry entries are marked coming soon and are not certified working. No production throughput or output fidelity benchmark has yet been run. This is an implementation inventory and remediation plan, not a pass certificate.

## Engine decisions

- PDF.js 6.x: retain worker-based rendering; modern API teardown already fixed. Audit font/CMap/WASM assets and browser compatibility before updating the pinned dependency.
- pdf-lib 1.17.1: older upstream release; retain for direct page/object edits pending differential tests. Age alone does not justify migrating to a new engine that changes page fidelity.
- Existing @wasm-zoo/qpdf: use structural decryption rather than screenshot-based unlock. Existing compression uses this engine; verify actual WASM build/version and supported options before expanding its responsibilities.
- Tesseract.js 7: load only for OCR, improve rendering input and release workers; English only at present.
- LibreOffice on Render: existing Word and Excel server-assisted paths. Actual server image/version, fonts, cold start and throughput are unverified. Do not substitute a text-only browser conversion for visual layout.
- html2canvas: raster output, not a browser print engine. HTML and EPUB renderer requires isolation review, asset handling and pagination overhaul; never claim exact layout.
- docx and pptxgenjs: output containers do not reconstruct original editable Office structure.

## Inventory of all 46 ready tools

| Tool | Current approach and remaining acceptance checks |
|---|---|
| Merge PDF | Direct page copy; compare geometry/text; test forms, bookmarks and links. |
| Split PDF | Direct page copy and ZIP ranges; test duplicate ranges, links and order. |
| Extract Pages | Direct page copy; test selection/blank pages and links. |
| Delete Pages | Direct page copy; test annotations and form retention. |
| Rearrange Pages | Direct page copy; test rotation/order, links. |
| Duplicate Pages | Direct page copy; test form field identity. |
| Rotate PDF | Page rotation property; test mixed existing rotations. |
| Crop PDF | Existing crop box respected; test offsets and visible bounds. |
| Compress PDF | Structural and embedded-image optimization; image-only fallback now opt-in. Test text, forms, image quality, actual file size; not lossless by default. |
| Repair PDF | Parse/re-save; test malformed xref, missing objects, QPDF repair candidate; cannot recover absent bytes. |
| Flatten PDF | Form flattening or explicit rasterization; test widgets, signatures, fonts. |
| Remove Blank Pages | Visual/text detection; validate faint content and scans before deletion. |
| Edit PDF | Direct page operations plus overlays; preview cleanup improved; test Unicode, fonts, page geometry. |
| Add Watermark | Standard-font text overlay; test crop/rotation and multilingual font coverage. |
| Cover Watermark Area | Opaque overlay, not true watermark deletion. |
| Add Page Numbers | Text overlays; test rotated/cropped pages. |
| Header & Footer | Text overlays; test fit and Unicode. |
| PDF Metadata Editor | Update document properties; test metadata/attachments. |
| Remove Metadata | Common property clearing; not comprehensive XMP/embedded metadata sanitization. |
| Redact PDF | Selected page rasterized with black rectangle; reject unsupported coordinate geometry; visual inspection required, not certified sanitization. |
| Compare PDFs | Extracted text comparison; visual changes and scans not covered. |
| Protect PDF | Existing encryption fork; evaluate AES-256 migration and password tests. |
| Unlock PDF | QPDF structural decrypt; validate page count and text; encrypted fixtures required. |
| Sign PDF | Editor stamps visual signature, not a cryptographic digital signature. |
| Fill PDF Forms | JSON field filling; test AcroForm types, appearance, XFA limitations. |
| JPG to PDF | Native image embedding and EXIF handling; test color spaces and orientation. |
| PNG to PDF | Native PNG embedding; test alpha, color profiles. |
| Word to PDF | LibreOffice server-assisted DOCX; compare Office golden fixtures and fonts. |
| Excel to PDF | LibreOffice server-assisted XLS/XLSX; verify print areas, wide sheets, pagination. |
| PowerPoint to PDF | Text-only PPTX export; needs genuine presentation renderer. |
| HTML to PDF | Raster capture; requires safe rendering, font/asset and pagination tests. |
| EPUB to PDF | Sorted HTML entries, not manifest/spine-aware; needs resource and ordering implementation. |
| Scan to PDF | Shares native image pipeline, EXIF, ordering and page sizes; test WebP and camera photos. |
| Markdown to PDF | Text-only export; formatting and full Unicode support outstanding. No silent Unicode deletion. |
| PDF to JPG | Dedicated lazy-loaded converter; selected pages, previews, JPEG lossy. |
| PDF to PNG | Dedicated converter; lossless pixel encoding but rasterizes PDF vectors. |
| PDF to Word | Editable text OR visual page images; complex layout/tables/OCR reconstruction outstanding. |
| PDF to Excel | Text workbook; not true table reconstruction. |
| PDF to PowerPoint | Image slides, fit without stretching; first-page aspect ratio defines deck, mixed sizes letterboxed. Editable objects not restored. |
| PDF to HTML | Extracted text, not visual layout. |
| PDF to EPUB | Extracted text, not visual layout. |
| Extract Text | PDF.js selectable text; reading order/line spacing require fixtures. |
| Extract Images | Currently renders pages, not embedded image extraction; component binding repaired. |
| OCR PDF | English text, higher input resolution and cleanup; validate scan accuracy and add languages/searchable PDF later. |
| OCR Images | English OCR, deferred worker; verify accuracy and cleanup. |
| PDF to Long Image | Bounded canvas, preserves proportions; test tall/large documents. |

## Release gates

Build and run browser regression tests using representative generated documents, encrypted samples, mixed orientation, Unicode, image-heavy/scanned, forms and damaged files. Compare page counts, boxes, text content, actual image dimensions, rendered pixel differences with tolerance, export validity and wall-clock timings on mobile and desktop. Office fidelity needs source-application reference exports. Never claim exact output for cross-format transformations; do not silently discard content or publish partial output. Actual production deployment and benchmark results are pending.

## 30 November — second engine pass

Seven targeted upgrades: coordinate-based Word tables and Excel grids; Impress backend for PPTX; embedded raster image decoding; multilingual Tesseract searchable PDF; sandboxed HTML print and bounded raster fallback; EPUB spine and embedded resource handling. These are approximate transformations, not exact reproduction. The PowerPoint feature needs both the Render Docker image and Cloudflare route deployed. Verify generated output, OCR language availability, browser print support, and conversion latency before marking production quality as passed.

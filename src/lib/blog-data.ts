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
    "slug": "make-pdf-smaller-than-1mb",
    "title": "How to Compress a PDF Under 1 MB and Keep It Readable",
    "excerpt": "Set the right compression target for a 1 MB PDF upload limit. Check the exact size in bytes and keep text searchable or scans readable.",
    "category": "tutorials",
    "tags": [
      "compress pdf to 1mb",
      "compress pdf",
      "upload limits",
      "pdf file size"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "updatedAt": "2026-12-30",
    "content": "For a strict limit of **1,000,000 bytes**, enter **970 KB** in LazyPDF's compressor. That target is 993,280 bytes. After downloading, check the file's actual size in bytes and reopen it to inspect the result. Make sure every required page is present and that the smallest print is still legible. If your file contains a digital signature, a barcode, or interactive fields, check those items separately. A PDF can meet the size requirement and still fail the task it was made for.\n\nOpen [Compress PDF with a 970 KB target](/compress-pdf?maxSize=970KB) and select your file to load the preset. Start with **Recommended** and turn the image-only option off when the text must remain searchable. The tool reports whether the best result met the requested target. If it misses, use the file's contents and the remaining size gap to decide what to change next.\n\n## Decide what under 1 MB means\n\nTwo systems can display similar labels and apply different limits. In decimal units, 1 MB is 1,000,000 bytes. In binary units, 1 MiB is 1,048,576 bytes. Some tools label that binary amount as 1 MB. A file with 1,030,000 bytes falls below the second threshold but above the first. A file manager may round that value to “1 MB” even though a portal will reject it.\n\nWhere the receiving system gives a byte count, use it. If all it says is “under 1 MB,” aim below one million bytes, with a small margin if the source can tolerate the compression. LazyPDF calculates KB in units of 1,024 bytes, so a custom target of **970 KB** is **993,280 bytes**. A target of **950 KB** is **972,800 bytes**. Either target gives you room below the decimal cap if the compressor reaches it. The 1 MB shortcut uses the larger binary quantity.\n\nA portal can also require a minimum size or specific resolution. Follow the current rules for the particular upload box. A file compressed to a smaller number is only useful when it meets the full set of requirements. Check actual bytes in the operating system's file properties if the rounded label is close to the limit.\n\n## Compress one copy in LazyPDF\n\n1. Check the source document's page count and file size. Keep that copy in a folder where it cannot be overwritten by the download.\n2. Open [Compress PDF with 970 KB selected](/compress-pdf?maxSize=970KB) and select the PDF. The tool accepts PDFs up to its displayed input limit.\n3. Choose the **1 MB** shortcut when that is sufficient for the destination. To stay below 1,000,000 bytes, enter **970** or **950** and select **KB**.\n4. Start with **Recommended**. It enables image-only output by default, so clear **Allow image-only output for additional savings** when you need searchable text. Keep the option on only if a visual copy meets your needs and you have preserved the source.\n5. Run the compression and compare the displayed output against the target. Save the result under a name that identifies the version.\n6. Open the result independently and compare the page count, small type, links or form behavior, and file bytes. Select that version when you return to the upload form.\n\nThe least destructive result may be the one that just fits. For example, choosing a 200 KB target because it is smaller can impose much stronger compromises than a 970 KB limit. Likewise, setting a target the original already meets adds unnecessary processing. If a properly sized file is rejected, read the portal error before attempting a smaller replacement.\n\nIf you are starting with separate photos, use [JPG to PDF](/jpg-to-pdf) to put the required pages in order first. Then compress the finished PDF and check each page for readable dates, reference numbers, and stamps.\n\n## Identify the main reason the file is large\n\n| What you see | Likely source of the extra bytes | First action |\n| --- | --- | --- |\n| Text selects cleanly and pages consist mostly of paragraphs | Embedded resources or a file already near its practical floor | Try structural optimization or re-export from the source |\n| Each page looks like a photograph and none of the text selects | Full-page images | Compare a balanced compression result and a new scan |\n| A report has a few oversized photos among many text pages | Embedded photographs | Resize the photographs in the original document, then export |\n| The packet includes thumbnails or long appendices | Pages that may be optional | Confirm requirements, then remove or split only as allowed |\n| The file grew after OCR or someone added signatures and notes | A new text layer, image version, attachments, or saved revisions | Check which document features must be kept |\n\nTry selecting a few words and pasting into a text editor. The page can be image-based if you cannot select text, though some files restrict copying. If you can select text, search for a phrase from the middle of the document. Some packets combine generated pages, photographs, and OCR pages, so test several sections. A test on the cover alone cannot tell you how the certificates at the back are stored.\n\nA generated PDF with small vector diagrams and embedded fonts can already be compact. A full-color photo of a sheet of paper may use far more space even with fewer words on it. It is usually easier to lower the weight of the photo or remove a needless blank scan than to force all pages through the same low-quality rendering step.\n\n## Keep text searchable when the recipient will use it\n\nA common requirement for resumes, reports, and reference documents is that someone can search or copy the text. If the document was generated from Word, LibreOffice, or a design app, export a compact version from that source if available. Try sizing images to the area they actually occupy and leaving the text as text. Search for your name, a section heading, and a distinctive phrase after export.\n\nWhen using the compressor, turn the image-only option off for this workflow. Check the setting again if you change the compression level, since switching levels can change it. Some images can still be optimized without turning entire pages into pictures. The ability to select words in the output confirms that the specific page you tested retained a text layer. Repeat the check on a page from each section, and check how copied words appear in plain text. An OCR layer can look visually unchanged even when the underlying recognized letters are wrong.\n\nFor a resume, open the original and the compressed copy on screen. Check the profile headline, technical skills, dates, and contact fields. Use the portal's preview if one is available. A resume with small enough bytes but image-only content may have fewer uses for a recruiter who wants to copy a line or search a name. See the [resume PDF formatting guide](/blog/formatting-resume-pdf-for-ats) for a more focused workflow.\n\n## Handle image-only scans without sacrificing essential detail\n\nStart with the content the scanner captured. A page that uses much of its area for shadows, a desk surface, or blank margins wastes pixels. Retake the image under even light. Keep the phone parallel to the paper, fill the frame with the sheet, and use the scanner's crop preview to retain the outermost text. A clean scan at a sensible resolution can be more legible at a smaller file size than a blurrier large scan run through an extreme compressor.\n\nGrayscale may be suitable for printed text when the recipient allows it. Keep color when color conveys information, such as stamps, diagram labels, highlighted corrections, or instructions that specify a color scan. Black-and-white thresholding can erase faint pencil marks and signatures even when the rest of the page looks unusually crisp.\n\nA different problem arises with a PDF that has both visible scans and an invisible OCR text layer. An image-only compression pass can discard the searchable layer. If the upload accepts the scan but you need to keep a searchable reference copy, store the original separately and label the submitted version by purpose. If searchable text is required in the actual upload, verify the final uploaded file by searching and copying a few phrases. Running [OCR PDF](/ocr-pdf) can add a search layer, but it creates a new output whose size needs to be checked again.\n\n## Allocate a size budget for a multi-page packet\n\nSuppose an application accepts one PDF below 1,000,000 bytes and demands a cover sheet and seven supporting pages. For a rough budget, 1,000,000 divided by eight gives 125,000 bytes per page on average, before accounting for document-wide resources. That is a planning number, not a per-page limit. A text cover sheet might use little space, leaving more room for one certificate with a detailed seal.\n\nTry a practical sequence. Begin with digital originals where the portal accepts them. Scanning a clean PDF from a printed copy introduces more pixels and removes the original text. Put the required files in the submission order, combine them with [Merge PDF](/merge-pdf), then run a moderate compression target on the assembled file. Open the result and examine the pages that carry the densest information.\n\nIf the result is 1,020,000 bytes, you only have to remove a little over 20,000 bytes to cross a one-million-byte threshold. Try a modest change to a photo or compare settings from the original. If the result is 4,000,000 bytes, reaching the maximum requires a reduction of about 75%. That calls for a bigger change, such as replacing phone images with cleaner scans or removing material the portal does not request. A separate-file workflow may be appropriate if the portal allows it.\n\nIf the recipient assigns one upload slot per document, keep those documents separate. A single combined file under 1 MB could still fail because the contents belong in several fields. Conversely, splitting a required packet into multiple compliant-sized PDFs only works when the system accepts them as a set.\n\n## Troubleshoot a target the compressor cannot reach\n\n**A file with mostly text barely gets smaller.** Try the native export's smaller-file option and compare file structure and readability. If the original is already optimized, converting it to images to save a few bytes can make the file larger or lose a useful text layer.\n\n**The smallest output is unreadable.** Start again from the source. Changing compression settings on an already degraded output applies further loss to content you cannot recover. Try reducing oversized original photos, cropping scanned blank borders before combining, or recreating the scan with stronger lighting.\n\n**The portal rejects a file that meets the size limit.** Check the upload instructions for extension, allowed page count, security restrictions, form requirements, page dimensions, and a possible minimum size. For a filename error, a simple name such as transcript.pdf is easier to test. Rename files through the operating system without changing a non-PDF's extension to PDF. Read the [PDF upload troubleshooting guide](/blog/common-pdf-error-messages-explained) for other symptoms.\n\n**The file opens but looks incomplete.** Zoom in on the edges of each scan. Check small registration marks, QR codes, watermarks, and footnotes. On a synthetic example you can print one page or test a code against a known expected value. For a real sensitive file, use an approved local viewer or verification process.\n\n**A signature indicator changed.** Keep the signed original and ask the issuing party for a smaller signed copy if a verified signature is required. A PDF signature may no longer validate after rewriting. A signature image can remain visible in a compressed copy even when the independent cryptographic verification has changed.\n\n## Compare two candidates without guessing\n\nImagine you have two compressed versions of a four-page reference packet. Version A is 987,400 bytes and keeps the selectable cover text. Version B is 742,000 bytes and renders every page as an image. If the requirement is a maximum of one million bytes, both fit. Review the same two pages in both candidates at normal zoom, then zoom in on the printed reference number and test one search. When searchability matters and Version A passes the check, the extra reduction in Version B offers little benefit.\n\nA separate destination might use a much smaller maximum, or it might require the PDF to display uniformly on an older device. In that case, compare the exact rule with the file's features before making a decision. If additional optimization is needed, use the source or the intermediate version with the most information still present.\n\nWhen saving several candidates, include one meaningful detail in the filename, such as packet-balanced.pdf or packet-image-only.pdf. A suffix like final-final-v3 cannot tell you whether the copy contains the selectable text. Once you decide, attach the verified copy from its folder and open the attachment preview if your application offers one.\n\n## Check before you submit\n\nLook in the specific folder where the browser saved the result. Check that the filename is the one you plan to upload and inspect the exact bytes. Compare page count and page order against the required checklist. Check important content at the zoom a recipient will use and consider one additional close pass for small figures.\n\nSearch or copy representative lines if the PDF needs to remain searchable. In an image-only file, zoom in on numbers that are easily confused, such as 3 and 8. Include any page with a reference number or stamp in that check. For a mixed packet, look at the rotated page and the last page as well as the first.\n\nAfter selecting the upload, verify that the portal displays the intended file. If it offers a preview or saved submission receipt, review it before leaving. A good local result can still be confused with an older file that has almost the same name. Preserve the original and final submitted versions until you are sure you can retrieve what you sent.\n\n## Frequently asked questions\n\n### What percentage must I reduce to reach 1 MB?\n\nUse the original file's actual byte count. Take your target divided by the original size, then subtract that ratio from one and multiply by 100. For example, a 2,500,000-byte file needs a 60% reduction to reach 1,000,000 bytes. A 1,250,000-byte file needs a 20% reduction. Use the arithmetic to gauge the likely tradeoff, then check the actual output.\n\n### Will the 1 MB button create a file of exactly 1 MB?\n\nIt is a maximum-size target. The file can come out smaller, or the best available result can still exceed the target. Use the result panel and verify bytes independently when a strict portal uses a decimal cap.\n\n### Can I make any PDF 1 MB without losing quality?\n\nSome files have removable inefficiencies, while others are already compressed or contain more fine detail than the size budget can support. Choose a quality-preserving attempt first and compare the result. A fresh scan or source export can give you a better use of the byte budget than a second lossy compression pass.\n\n### Do I have to compress a PDF that is already under the limit?\n\nNo. Use the existing copy if it already meets the recipient's requirements and your verification checks pass. Save compression for a file with a measurable size or delivery problem."
  },
  {
    "slug": "replace-one-page-in-pdf",
    "title": "How to Replace One Page in a PDF",
    "excerpt": "Swap an outdated page for a corrected version. Follow a three-tool LazyPDF workflow and verify page order, bookmarks, and form fields.",
    "category": "tutorials",
    "tags": [
      "replace pdf page",
      "organize pdf",
      "merge pdf",
      "reorder pages"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "To replace one page in a PDF, make a copy of the original, locate the page by its position in the file, and prepare a one-page PDF containing the correction. Use a PDF editor's **Replace Pages** command if you have one. Another method is to place the replacement at the right position and remove the old page, keeping the total page count unchanged. In LazyPDF you can do that with [Merge PDF](/merge-pdf), [Delete PDF Pages](/delete-pdf-pages), and [Rearrange PDF Pages](/rearrange-pdf-pages).\n\nBefore replacing anything, check whether the document has bookmarks, links, interactive form fields, or a digital signature. Page content and navigation can be handled separately by the editor. A new page can look right even when a bookmark, link, or field on or around that page needs adjustment. Preserve the original so you have a reference and can return to its previous state.\n\n## Find the page you actually need to replace\n\nUse the page position in the file's thumbnail list, then confirm that the text and layout match the page you intend to replace. If the first physical page is a cover and two pages are numbered in Roman numerals, the printed page 1 may be the fourth thumbnail. Bookmarks may point to that page by title. A page size or orientation change can also make a thumbnail look different from the page numbers in the footer.\n\nWrite a short description of the location. For example, “thumbnail 7, printed page 5, headed Plant inventory” gives you three ways to find the page. A change request that says “replace page 5” can mean a printed number or an absolute file position. Check against the neighbouring pages before proceeding.\n\nVerify the specific correction. A replacement might be a newer copy of the same form, a chart with a corrected label, or a cleaner scan. Open the supplied PDF and confirm that it contains the expected update. If it is an extract from a longer report, confirm that it has the current footer, version date, and title. Using a correct chart inside last year's layout can make the content look like it came from a different document.\n\n## Prepare the one-page replacement\n\nIf the corrected page already exists inside another PDF, use [Extract PDF Pages](/extract-pdf-pages) to save just that page. Open the extract and check the page count. If the source is a document editor, export the corrected page using the appropriate page range. Compare its size and orientation with the adjacent pages. A replacement made from a slide might be wide and short even when the target page was portrait A4.\n\nWhere possible, generate the page from the same original document template. It is easier to keep the original margins, fonts, and graphics this way. Check whether headings or footnotes depend on the previous page. An entire source re-export can make more sense than replacing one page if the change moved text across several pages or modified the numbering of headings.\n\nIf the incoming page is a scan, use a sharp scan under even light and make sure all corners are visible. A blurred page can be technically correct and still harder to read than the rest of the packet. For a new page that readers need to search, preserve native selectable text when exporting, or add OCR to the scan and verify the result. Choose the treatment based on the document's needs and retain the clean source.\n\n## Use LazyPDF to replace one page\n\nFor an ordinary, unsigned PDF, start from the original and the verified one-page correction. The following sequence uses three tools and creates a new output. Keep the intermediate files until you have checked the final one.\n\n1. In [Merge PDF](/merge-pdf), put the original PDF first and the one-page correction second. Merge and save the result. If the original contained 10 pages, the corrected page should now be at the end in position 11.\n2. Open the merged copy in [Delete PDF Pages](/delete-pdf-pages). Select the original page that must go. Confirm the position by reading its heading or another anchor. Keep the last page, which contains the correction. Save the trimmed copy.\n3. Open the trimmed copy in [Rearrange PDF Pages](/rearrange-pdf-pages). Move the last thumbnail, the corrected page, into the original page's position. If the page to replace was the last page, the correction already fills that spot after deletion. Save the updated file.\n4. Confirm the original document's page count and compare the replaced page and the neighbouring pages with what you intended. Give the final result a recognizable name before sharing.\n\nWhen the original is a one-page PDF, the verified replacement by itself is the result. If the corrected page is already bundled with the target pages, check that it is really a duplicate before deleting the erroneous version. Two similarly titled pages can contain separate material that belongs in the packet.\n\nFor bookmarks or form fields that need to survive, test the exact tools you will use on a representative copy. Page-by-page assembly can omit features stored at the document level. Use a dedicated replacement workflow or re-export from the source when retaining those features is a requirement.\n\n## Work through a ten-page packet\n\nSuppose a training handbook contains 10 pages and has an outdated chart in position 7. The old chart ends with “Sample period 1–14 June,” and the new chart covers “Sample period 1–30 June.” The file has a plain cover and ordinary text inside. The task is to replace the chart without changing the original six pages or last three.\n\nMerge the two files with the correction after the handbook. Check that page 7 still has the old date and page 11 has the updated date. Delete page 7 and reopen the result. It should have 10 pages, with the new chart at position 10. The page that used to be position 8 is now temporarily position 7.\n\nMove the new chart from position 10 so it sits before the old position 8 page. Once the tool saves the rearrangement, the last three handbook pages should be back at positions 8, 9, and 10. Search or visually inspect both date phrases. If you find the old date elsewhere, check whether it is appropriate for that context or if that content also needs revision.\n\n| Point in the workflow | Page count | Where to find the correction |\n| --- | --- | --- |\n| Original | 10 | Separate one-page file |\n| After merging | 11 | Last position |\n| After deleting the old chart | 10 | Last position |\n| After reordering | 10 | Position 7 |\n\nAn easy error is clicking first on the new chart at the end and deleting it because the title matches the old one. The position, version marker and date together distinguish them. During reordering, compare two neighbours in the final output. That finds an off-by-one placement even when the final page count is correct.\n\n## Use a dedicated replace command when navigation matters\n\nDesktop PDF editors may offer a command that replaces a page's visible content while keeping some interactive elements associated with the original page. Adobe describes its behavior and controls in the [Acrobat Replace Pages guide](https://helpx.adobe.com/in/acrobat/desktop/edit-documents/organize-pages/replace-pages.html). For an Acrobat workflow, open the target file, choose **Organize pages**, select **Replace**, and identify both the original range and where the corrected range starts in the source file. For one page, verify that you selected just the intended destination page.\n\nThe preserved elements still need testing. If a link on the old page covered a button near the top right, a replacement with a wider header can move the drawing without moving the clickable rectangle. Clicking the visibly labeled button in your final copy is a better test than seeing a hyperlink entry in a list. Test bookmarks that lead to the replaced page and links from the replaced page to other pages. Outlines on the replacement source may have their own destinations that require review.\n\nIf the document is a tagged PDF, changing content on one page may affect the tags and reading order. Look closely at headings, table titles, and figure descriptions. For a long accessibility-sensitive publication, have the original author update the source and generate the complete PDF with the required structure. Use the [accessible PDF guide](/blog/pdf-accessibility-tagged-pdf-screen-readers) to check the output.\n\n## Handle changes that involve signatures or forms\n\nSave the original signed PDF without modification. Visible handwritten-style markings and cryptographic signatures have different properties. A new PDF may still display an image of a signature while its verification state has changed or the signature data is absent. If a valid digitally signed revision is required, the issuer needs to make or approve the updated version in the proper signing workflow.\n\nIf the page contains form fields, determine which values need to remain editable. A form can have several fields with related names, validations or calculations that depend on values from other pages. Copying one page may not copy all of that behavior. If the official template is wrong, obtain the appropriate replacement form instead of locally swapping its page unless the issuer allows it.\n\nFor an internal form with a fixed visual output, you can create an authorized display copy after checking the data and signature requirements. Keep the interactive original so you can inspect the stored entries and compare the versions. For a form filled by multiple parties, confirm the correction and revision number before anyone resumes entering data.\n\n## Fix page size, orientation, and numbering issues\n\nThe new page may have been exported to Letter while the old file uses A4. The width difference is easy to miss on screen if the viewer scales thumbnails automatically. Compare the actual page size of the replacement and the neighbouring pages before inserting it. If the recipient expects a standard paper size, see [how to resize a PDF to A4](/blog/resize-pdf-to-a4) for ways to set and verify dimensions.\n\nIf the corrected page was scanned sideways, apply the page rotation to the one-page file and reopen it before merging. A 90° rotation can make a chart readable, but it may also change how the paper will be oriented at print time. Keep intentionally landscape pages if the layout requires them and the recipient accepts them.\n\nA footer number is usually ordinary content painted on the page. After reordering, check whether the printed label agrees with what the preceding and following pages expect. Viewer page labels can also differ from absolute positions. If the replacement's footer says “Page 1” although it is intended to be printed page 7, fix that in the source when possible. Add a separate stamp only if that is acceptable for your use, and ensure that it does not overlap existing information.\n\n## Replace several nonadjacent pages safely\n\nFor two distinct corrections, record the destination positions and make one clearly named file per replacement. For example, use page-4-revised-map.pdf and page-9-revised-signup.pdf. If you use a dedicated replace command that keeps the total page count stable, finish one correction and compare its neighbours before applying the other. That keeps the remaining positions easy to identify.\n\nA delete-and-reorder workflow shifts positions as soon as you remove the first page. Plan the final order before deleting anything. You can use the page headings and printed numbers to confirm each destination. If both replacements have the same headings as the old pages, inspect a version-specific detail, such as the corrected label or a changed date, before selecting an old page for removal.\n\nIf the revised source spans more pages than the original block, the job is an insertion and removal rather than a like-for-like replacement. Review the new overall page count and update any printed table of contents or index that points to later pages. Verify the related links if the packet is designed to be navigated online.\n\n## Verify the final PDF where it will be used\n\nReopen the output from disk. Count pages and inspect the replaced page at normal size. Compare the preceding and following pages with the original. Check a sample of unaffected content such as the cover and the last page. For a table or correction with small text, zoom in and confirm the corrected value and units.\n\nIf you need an option to recover, keep the original and the replacement separately. Name the result with its revision or date as your workflow normally does. Avoid sending the generic tool-generated filename when the receiver has an established document reference or requires a specific attachment name. In a shared workflow, record which page changed so colleagues can review the revision.\n\nIf you will print the file, open print preview for the replacement and its neighbours. The page may look right on screen but pull paper from a different tray because it uses another size. Align paper-size settings or re-export as required. If you will upload it, check the preview generated by the receiving portal. Confirm file size and the position of the corrected page after any compression.\n\n## Frequently asked questions\n\n### Can I replace multiple pages at once?\n\nYes. A dedicated replace feature can match a range in the target PDF with a range in the replacement document. Confirm the two ranges have the intended count, then compare the boundaries and all revised pages. With basic tools, handle a contiguous block as a unit and check the total at each stage.\n\n### Can I replace page 3 with an image?\n\nConvert the image into a one-page PDF at the correct dimensions before replacing the old page. Use [JPG to PDF](/jpg-to-pdf) or another suitable export. Review the image's orientation, resolution and margins. If the reader will need to search the text, consider OCR and check the result separately.\n\n### Will the replacement change my PDF's file size?\n\nIt can. A large image can increase the file size even though the page count is the same. Compare the exact bytes after saving. If you need to stay under an upload limit, check the version after compression as well as before.\n\n### Can I replace a page with its original annotations intact?\n\nIt depends on how the editor stores and transfers annotations during replacement. Test with the copied document and click or inspect the relevant markups in the final PDF. If preserving editable notes or evidence matters, use a workflow that specifically supports the annotations you need."
  },
  {
    "slug": "resize-pdf-to-a4",
    "title": "How to Resize a PDF to A4 and Check the Page Size",
    "excerpt": "Set a PDF to 210 × 297 mm, fit Letter or mixed-size pages onto A4, and check the saved file for clipping and readable text.",
    "category": "tutorials",
    "tags": [
      "resize pdf to a4",
      "pdf page size",
      "a4 paper",
      "print pdf"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "To resize a PDF to A4, create a copy with pages that measure **210 × 297 mm** in portrait orientation. If the file already looks right and you only need to print it on A4 paper, choose A4 and **Fit** in the print dialog. If a portal or recipient expects the file itself to have A4 pages, save a new PDF from that dialog and check the saved page dimensions. Those two jobs use similar settings, but only the second changes the file you send.\n\nBefore you start, decide whether you must keep fillable fields, links, bookmarks, a digital signature, or an accessible reading order. When those features matter, export again from the original Word, design, or spreadsheet file on an A4 canvas if possible. Keep the original PDF and review the new copy independently. A printed version can look identical while losing information that a viewer or receiving system uses.\n\n## Check the PDF you already have\n\nA PDF can contain several page sizes. A cover might be A4, a report could be US Letter, and a folded chart could be A3. This often happens when contributors export files with their own defaults and someone combines the results. The pages may look equally wide on screen because a reader fits each page to the window.\n\nSelect a page and inspect its size using the document properties or page information in your reader. Some readers only report the first page. In a mixed file, compare an ordinary page, an appendix, a chart, and the last page. If you use Poppler, the command below reports dimensions for the first three pages. Replace the range with the pages you want to inspect.\n\n    pdfinfo -f 1 -l 3 packet.pdf\n\nA4 is approximately 595.28 × 841.89 PDF points, and US Letter is 612 × 792 points. A4 landscape has the same two measurements in reverse. Viewers may round the numbers, so 595 × 842 points is a normal display of A4. If you see a result such as 612 × 792 on one page and 595 × 842 on another, the file contains both Letter and A4 pages.\n\nAlso check for visible crops. A PDF stores page boundaries separately from its drawn contents, and a viewer may report the displayed crop size. Content can exist outside what you see. Expand neither a crop nor a print area on files containing sensitive material unless you first establish what the hidden area contains.\n\n## Pick the workflow that fits the file\n\n| What you need | Best starting point | What to verify |\n| --- | --- | --- |\n| Print the existing file on A4 | Choose A4 paper and Fit | Print preview and one actual sheet |\n| Deliver an A4 copy from a plain PDF | Print to PDF with A4 and Fit | Dimensions on several output pages |\n| Keep native text, links, or accessibility | Re-export the source file with A4 settings | Search, links, reading order, and page breaks |\n| Keep a fillable form or signed record | Request an A4 version from the issuer | Fields and signature state in the supplied file |\n| Submit one physical drawing at exact scale | Obtain source or publisher guidance | Reference measurement on a test print |\n\nA file called report-a4.pdf may still be Letter. A print preview labeled A4 tells you the intended paper size for that job, but opening the newly saved file is how you verify the actual output. Conversely, you can print a non-A4 file on A4 without changing the document on disk.\n\n## Print the existing PDF on A4\n\nOpen the PDF in a reader with a print preview. Select the physical printer, set paper size to A4, and load A4 stock. For a reader that offers a page sizing setting, choose **Fit**. Start with automatic orientation if the job contains a mix of portrait and landscape pages, then inspect at least one page of each layout. On some printers you may need to set the paper size in the printer properties as well as the reader.\n\nUse **Actual size** when a centimeter on the document has to equal a centimeter on paper and you can see sufficient clearance around the content. Use **Shrink oversized pages** if the application offers it and you want to keep smaller pages at their current scale. Very small labels can become larger than intended when you choose Fit, especially if the source page was designed for a ticket or envelope.\n\nIf the printer uses different trays, a setting such as **Choose paper source by PDF page size** can make a Letter page request Letter stock even when you intended a uniform A4 job. Disable that behavior for an A4-only batch. Print a single representative page before printing the whole packet. A border that survives preview may still be clipped by a printer's nonprintable margins.\n\nAdobe documents the common [print sizing options](https://helpx.adobe.com/acrobat/desktop/print-documents/set-up-and-print-pdfs/page-size.html) and how tray selection works for [mixed page sizes](https://helpx.adobe.com/acrobat/desktop/print-documents/set-up-and-print-pdfs/mixed-sizes.html).\n\n## Save an A4 copy from a browser or PDF reader\n\nChoose the new file's destination before assuming a print setting will carry over. On a desktop, a browser might offer **Save to PDF** or **Save as PDF**. Windows may list **Microsoft Print to PDF** as a printer. On a Mac, the system print panel usually has a PDF menu that includes a save option. Names and available controls depend on the reader and the operating system.\n\n1. Open a copy of the original PDF in a reader that displays all pages correctly.\n2. Open Print and pick the PDF destination.\n3. Set the paper to A4 and check whether the destination changed the previous paper size.\n4. Select one page per sheet. Turn off booklet, poster, multiple-page, and duplex settings that are unrelated to the output.\n5. Choose the orientation that keeps the content readable. Use Fit if the reader exposes it and check the preview.\n6. Remove reader-added headers or footers if the preview shows an unwanted date, URL, or page number.\n7. Save with a distinct name, such as packet-a4-v1.pdf. Open that file from the folder, rather than reviewing the still-open input.\n\nSome applications give you one orientation for the entire print job. For a packet with a wide table, the default portrait conversion may shrink the table more than you want. If the recipient accepts both A4 orientations, export that section in landscape. When combining separate sections with [Merge PDF](/merge-pdf), check the combined page order and dimensions. Merging preserves a mixture of layouts, so it cannot turn a Letter page into A4 on its own.\n\nA reliable paper-size control may be absent from a phone's share sheet. If you need to deliver a verified A4 file and the preview gives no size control, use a desktop print dialog or export from the originating app. Sending a file to another device solely to print it adds one more copy to keep track of, so give the two versions distinct names.\n\n## Export again from the original document\n\nIf the source is a Word document, change the page size to A4 in its layout settings and check section breaks. One section can have its own size and orientation. A document that fit exactly across two Letter pages may wrap differently after changing paper size. Preview every section that contains a wide table, an anchored image, a page number sequence, or a running header.\n\nFor Excel or another spreadsheet, set A4 in Page Layout, confirm the print area, and check the page breaks. Choosing one page wide can keep a long table readable while allowing multiple pages tall. Forcing a large table onto one page in both directions can reduce text to a size that few people can read. Inspect repeated column headings and any formulas that display errors because a narrow cell truncates a value.\n\nA design app or layout program gives you more control over font embedding, bleed, and exact coordinates. Change the canvas and margins there when a print shop has supplied a specific trim or bleed requirement. If a shop expects an A4 finished piece with bleed outside the trim, follow its instructions for the exported sheet dimensions. An A4 output from a generic print dialog can clip that extra area.\n\nNative export provides more control over interactive links, outline entries, and accessible structure. Verify those features in the output. In a packet intended for screen readers, searchability is only one part of the check. Read the saved headings and table content in order with the available accessibility tools.\n\n## Work through a mixed-size packet\n\nImagine a nine-page training packet. It begins with an A4 cover, includes seven US Letter worksheets, and finishes with an A3 diagram that will be projected separately. The organiser needs a printable A4 packet for participants. First decide whether they want the diagram reduced into the booklet, supplied separately, or replaced with two enlarged views.\n\nThe scale to fit a Letter portrait page onto the full width of A4 is roughly 97.3% before printable margins. That is 210 mm divided by 215.9 mm. The page becomes slightly narrower but typically retains most of its original readability. An A3 page fitted to A4 reduces to roughly 70.7% before margins. A label printed originally at 8 points would occupy the equivalent of about 5.7 points. That difference is large enough to merit a separate diagram file or a redesigned handout.\n\nNow consider a different constraint. If a template has registration boxes at a fixed position, fitting the page shifts or scales those boxes. If a portal expects an exact template, use the issuer's original file and ask the issuer to supply a version in the required format. Preserve a signed version in its original form so a change in page dimensions does not get confused with an authorized revision.\n\nWhen preparing the worksheets, review the outside corners, footnote markers, and page numbers. Tables that look ordinary in the middle can have a rightmost column clipped. If you are making an internal packet and still have the source, move the table's margins inward or use an A4 landscape layout, then choose the treatment for the other pages separately.\n\n## Understand what cropping can do\n\nCropping changes the visible window. It can remove excess space around a photographed receipt or improve the proportion of a scan before you place it on a page. It cannot by itself enlarge a narrow Letter or receipt canvas to A4, and a crop can leave original content in the file outside the visible area.\n\nUse [Crop PDF](/crop-pdf) when the borders are the problem and the same trim makes sense for the selected document. Inspect every page if the scanner produced different margins or if someone placed notes near an edge. Room for a punch hole or a printed date may be intentional. A barcode near the bottom edge can be hard to notice until it becomes unreadable.\n\nIf the task involves concealing a name, an account number, or another sensitive field, use a proper [PDF redaction workflow](/blog/how-to-redact-sensitive-information-pdf). Test the finished copy by searching and attempting to select the removed area. Redaction and page sizing have separate success criteria, so do each carefully from a protected master.\n\n## Fix a result that looks wrong\n\n**The file still says Letter.** Check the selected destination first. Changing the size for a physical printer does not necessarily change the settings for a PDF destination. In applications with two print panels, inspect both the application preview and system page setup. Then reopen the output file and check every kind of page again.\n\n**The content is too small.** Determine whether the whole sheet was fitted with extra margins or whether you exported a landscape chart to portrait. Choose A4 landscape for appropriate pages. If the source is available, reflow the table or graphic for A4. Zooming the PDF preview makes it easier to inspect but leaves the printed size unchanged.\n\n**The pages are the right size but the text no longer selects.** A rendering option, image export, or scanner-based source may have produced image pages. Return to native export when you can. For an image-only scan, [OCR PDF](/ocr-pdf) can add recognizable text, which you should compare with the image before relying on it.\n\n**A link or form field is gone.** Reopen the original and try its interactive elements. A print-based copy can lose them. Avoid making a second print copy of the first in hopes of restoring them. Re-export the source, or request an A4 edition that retains the required behavior.\n\n**Files with the same dimensions still print differently.** Compare their effective margins, content orientation, and print settings. One file may place a border nearly edge to edge and the other may have a generous inside margin. Try the same reader, printer, and paper tray for both test prints before changing the files.\n\n## Verify the output in the order a recipient will use it\n\nOpen the saved file by filename. Check dimensions on the first and last pages and on any sections that came from a different document. Read page numbers and compare the number of pages with the original. Inspect the smallest type at a comfortable zoom, plus any special characters, diagrams, and signatures. For an email attachment, verify the attached filename. For an upload, use the portal preview if there is one.\n\nFor a printable template, measure a reference line on a physical copy. A blank form can still have a border that is technically visible but placed too far from the holes or tabs of a preprinted sheet. If layout is more important than paper economy, export another version and label it for that use.\n\nThe result should satisfy the actual request. A document that can be printed legibly on A4 is suitable for many offices even if the stored PDF contains multiple page sizes. A file that must pass a page-dimensions check needs A4 pages in the output itself. If someone will edit, sign, or automatically read it, test those properties in the version you plan to hand over.\n\n## Frequently asked questions\n\n### Can I use A4 landscape and portrait in one PDF?\n\nYes. A PDF can mix page orientations and dimensions. A4 portrait and landscape have the same two side lengths; the direction is different. If a submission system explicitly requests a single orientation, follow its instructions.\n\n### Does resizing to A4 make the PDF smaller in megabytes?\n\nPage dimensions and upload size are different measurements. Print-to-PDF may make the output larger or smaller depending on embedded fonts and images. If you also need to meet a byte limit, use [Compress PDF](/compress-pdf) on a copy after confirming the page sizes, and then inspect the final file again.\n\n### What happens if I choose Actual size on a Letter page?\n\nThe reader prints without scaling. Since Letter is wider than A4 by about 5.9 mm, content near the left and right edges may be cropped, depending on how the reader positions the page and the printer's margins. For an ordinary worksheet, check Fit first. For a calibrated line or template, preserve the scale and verify how the edges are handled before printing a batch."
  },
  {
    "slug": "ocr-marathi-scanned-pdf",
    "title": "Marathi OCR for Scanned PDFs and Mixed Marathi-English Text",
    "excerpt": "Recognize Marathi in a scanned PDF, keep English words when needed, and check Devanagari text before you export searchable PDF or TXT.",
    "category": "tutorials",
    "tags": [
      "marathi ocr",
      "ocr",
      "scanned pdf",
      "extract text"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "To extract Marathi text from a scanned PDF, run OCR with Marathi as the document language. Choose a **searchable PDF** when you need to keep the page image and find words inside it. Choose **plain text** when you need to edit the recognized words or paste them into another document. In [LazyPDF OCR PDF](/ocr-pdf), select **Marathi** under Document language. Keep **Also recognize English** on when the pages contain English names, labels or reference numbers written in the Latin alphabet.\n\nThe output needs a review. A scan can look intact while the recognized spelling of a name is wrong. Test a few known words and numbers in the saved output before you use it as a reference, translate it, or copy anything into a record.\n\n## Check whether the PDF needs OCR at all\n\nOpen the PDF and search for a clearly visible Marathi word. Try one with a simple spelling, such as **दिनांक**, if it appears on the page. Select a short phrase and paste it into a plain-text editor. If the words and their order survive the paste, the file may already contain usable text. You can save time by extracting from the existing PDF.\n\nLook at pages from different sources if they were put in a single packet. A digitally created cover can be searchable, while the photographed receipt and the photocopied certificate behind it are images. If text can be selected but pastes as unrelated symbols, the PDF's existing text mapping or its old OCR layer may be the problem. Compare the copied text with the displayed page before deciding whether to replace it with a new OCR copy.\n\nA document can also appear as a collection of photos when viewed inside a PDF reader. Zooming may reveal pixels around each letter. OCR estimates words from those pixels. It cannot restore a small handwritten mark or missing line that was never captured. For a missing or cut-off area, retake the scan or work with a clearer copy.\n\n## Choose an output for what you will do next\n\n| Situation | Choose | Review first |\n| --- | --- | --- |\n| Search a Marathi archive and consult the page image | Searchable PDF | Can you find several known words on the right pages? |\n| Edit or translate a short Marathi passage | Plain text | Check spelling, line order and punctuation against the scan |\n| Find receipt numbers or dates in a packet | Searchable PDF or plain text | Compare each critical number with the image |\n| Reuse a table in a spreadsheet | Plain text as a starting point | Rebuild the rows and check totals |\n| Keep an official PDF with forms or a verified signature | Keep the original and make a separate OCR reference copy | Label the copies by purpose |\n\nA searchable PDF consists of the visible page and a layer of recognized text that your PDF reader can use to find or select words. LazyPDF recreates pages as images with OCR text in this mode. The output does not preserve the original links, form fields, vector content, or signatures. For an official copy, retain the unchanged source. Use the searchable derivative as a working reference.\n\nA TXT file gives you the recognized text by page, without the original positions. It can be easier to correct and reuse. A table in the source may come out as uneven columns or wrapped lines. For spreadsheet work, compare the page image with the extracted text and assign values to columns deliberately.\n\n## Run Marathi OCR in LazyPDF\n\n1. Choose the PDF in [OCR PDF](/ocr-pdf). Use the original scan or a clearer second scan rather than a copy that has been heavily compressed.\n2. Set **Document language** to **Marathi**. Tesseract's language identifier for Marathi is **mar**. Marathi and Hindi both commonly use Devanagari, but the language setting gives the engine different recognition data.\n3. Use **Also recognize English** for a mixed document when it has English headings, company names, addresses, or Latin-script identifiers. Try with it off for a short Marathi-only sample if the result is inconsistent.\n4. Select **Searchable PDF** or **Plain text (.txt)** and choose **Run OCR**. The first run may download recognition language models. Large scans can take longer on a phone.\n5. Find the downloaded output. In a searchable PDF, search for three distinctive words on different pages. In the plain text export, check the text against the starting scan and copy a short test line into the program that will use it.\n6. If some pages fail the check, identify those pages and improve their images or settings. Use [Extract PDF Pages](/extract-pdf-pages) to test a shorter set before reprocessing a large file.\n\nThe tool works on the document in the browser. An initial network request for language models is separate from the recognition of your document. If you are handling records for an organisation, follow its procedures about copies, storage and approved devices. [Tesseract's documentation](https://tesseract-ocr.github.io/tessdoc/Data-Files-in-different-versions.html) lists recognition models by language, and [W3C's OCR technique](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF7) explains the value of genuine text in place of image-only scans.\n\n## Help the recognizer read the page\n\nStart at the scanner or camera. Put the page flat under even light, keep the phone directly above it, and check the focus on the smallest text. Move a lamp if glare crosses a line. With a thick book, copy the page while controlling shadows in the gutter. The engine may treat a dark shadow as part of the writing or skip the lines close to it.\n\nKeep room around the top and bottom of the printed text. A tight crop can cut off vowel marks or words at the edge. Devanagari text has marks that appear above, below, and beside the main letter. A small mark can change a word even when the main line of type seems legible. Include the whole line when adjusting the scan. If several pages share the same blank border, [Crop PDF](/crop-pdf) can trim it from a working copy. Check the result before applying OCR.\n\nFor documents scanned on a flatbed, a source setting around 300 DPI is a practical first test for clear print, with appropriate adjustments for very small characters or existing blur. What matters is whether the original image contains enough information to distinguish letters. Resizing a blurry image upward produces more pixels but cannot recreate the missing details. A sharp monochrome original can work well, while a faint stamp may require grayscale or color.\n\nCorrect the orientation before recognition. An upside-down back page can be missed even when it looks easy to flip by hand. Use [Rotate PDF](/rotate-pdf) on the affected pages, then confirm that the new copy opens with upright text. If the camera created a slant or trapezoid, retake the scan or use the scanning app's perspective controls to get more consistent line shapes. See the [phone scanning guide](/blog/how-to-scan-documents-with-phone-to-pdf) for step-by-step preparation.\n\n## Check Marathi letters, marks and numerals\n\nSearches work best when you know the exact word you expect to see. Use a straightforward heading such as **शाळेचे नाव** or a short label such as **पावती क्रमांक**, if it appears. Try a more distinctive word with a conjunct or a vowel mark. If the first search misses, copy the visible line from the OCR result and compare the text in a Marathi-capable editor. On a scan of a faded form, you may see a similar-looking letter or an omitted mark.\n\nCheck the original numeral system. A form can contain **१२३४** in Devanagari numerals and **1234** elsewhere. Both may represent the same number, but a literal search for one string can miss the other. You may want to keep original script for transcription and create a separate normalized column when using the values in a spreadsheet. Preserve the original spelling of names and places unless a source or style guide supports the change.\n\nDo not infer values from a near match. A reference number printed faintly on a form can look like a digit it is not. A Marathi vowel sign may be misread if it is close to a table line. Verify tokens where a single error matters, such as the day of a date, a pin code, a receipt amount or a serial number. Rotating, cropping or rescanning can help before OCR, but checking the result is how you catch the errors that remain.\n\n## Work through a Marathi-English example\n\nImagine a practice packet of three pages. Page one is a Marathi notice with the heading **प्रशिक्षण कार्यशाळा**. Page two has an English heading and a reference **REG-0148**. Page three lists small Marathi labels and a total printed as **₹ १,२५०**. The packet contains no actual personal information. Pick these as your check strings before running recognition.\n\nStart with Marathi plus English. Save a searchable PDF and try to find **प्रशिक्षण**, then **REG-0148**. If the first matches but the reference does not, select the visible reference line and paste it into a text editor. The scan might have a faint hyphen or a glyph that the model reads as the letter O instead of zero. For page three, check the image next to the extracted amount. Pay attention to the currency symbol, comma and each numeral.\n\nIf page two is entirely English and recognition struggles, try an English-only pass on that page and compare the text results. If page three is faint, improve the scan in the source and test just that page. Avoid replacing a good copy of pages one and two merely because page three needed a new capture. Save the reviewed derivative after all three pages meet the intended use.\n\nFor a plain-text version, copy the heading and reference into the intended editor. Check that they remain readable after saving and reopening the text file. When the destination is a spreadsheet, paste through a text workflow if you want to preserve the hyphenated identifier and its zero. Compare the cell with the page before relying on it for sorting or searching.\n\n## Fix common OCR problems\n\n**Search finds some words but skips a whole page.** Check whether that page is upright, blurred or blank. Inspect the new searchable file and try selecting words from the missing page. For a high-resolution stack that exhausts browser memory, test the affected page by itself and compare it with the original before retrying the entire packet.\n\n**Marathi results look like Hindi spellings.** Confirm which recognition language was selected. Both languages can use similar characters, and a mixed document can contain both. Try a smaller region or separate the pages by language and check the words against the source before using the result.\n\n**The output has text, but line order is wrong.** Multi-column articles, side notes and tables can confuse the reading order. Compare the extracted lines to each visible column. For text reuse, split the work by page or region and reassemble the sections in the intended order. A searchable page can still need remediation to work well with a screen reader.\n\n**A PDF viewer cannot find an exact phrase.** Search one distinctive word at a time. Special punctuation, a different Unicode representation, a line break, or a single recognition error can break the longer match. Try selecting the phrase and viewing what the PDF actually contains as text.\n\n**The text file opens with broken characters.** Check whether your editor opened it as UTF-8 and uses a font that supports Devanagari. Open the same text in a second editor before rerunning recognition. A missing display font and a genuinely incorrect recognized character require different fixes.\n\n**Handwriting is unreliable.** Use a clear printed copy if available, or transcribe the necessary handwritten lines with a human review. Keep the page image beside the transcription. For identity numbers or amounts, ask another reviewer to compare whichever values the workflow depends on.\n\n## Record which pages were checked\n\nFor a large reference file, keep a small review log beside the original. A simple entry such as “Page 8, receipt heading searched, amount verified against scan” tells a later reader what has been examined. Flag pages that were excluded because the capture was unreadable. This is especially useful when an archive includes a mixture of clean print, rubber stamps and handwritten notes.\n\nPick test words that occur on only a few pages. A broad search for a common word can give several hits while still missing the important page. Then choose one check that depends on an exact value, such as the last four digits of a reference number. When comparing two OCR runs, use the same set of words and references before changing any other settings. Keep the version with the better results for the pages you actually need to search.\n\n## Prepare the result for reliable reuse\n\nWhen you want searchable reference pages, compare the page count with the source and search for terms from the beginning, middle and end. Review the pages that came from weaker photos. Keep an original and a separately named OCR copy so someone reading the OCR result can refer to the exact image when a word is uncertain.\n\nWhen you want editable text, fix lines in the exported file against the image and preserve page markers for longer packets. Avoid blindly replacing a character everywhere. A consistent-looking misread can still be correct in another word. Capture uncertainty explicitly in a working transcription when you cannot obtain a clearer source.\n\nIf the goal is accessibility, also check reading order, language, headings, alternative text and any other requirements for the final document. An OCR layer is a start for an image-only PDF. It does not establish that the reading experience is correct. See the [PDF accessibility guide](/blog/pdf-accessibility-tagged-pdf-screen-readers) to understand what an accessible export needs.\n\n## Frequently asked questions\n\n### Can I convert a Marathi PDF to Word using OCR?\n\nRecognize the scan first, then use the plain-text export to create or edit a Word document. You may have to rebuild headings and tables. If a source PDF already has good selectable text, the [PDF to Word guide](/blog/how-to-convert-pdf-to-word) explains when an editable export is practical.\n\n### Should I use Hindi OCR for a Marathi page?\n\nChoose Marathi when the main language is Marathi. Some letters will be common, but the typical words and spellings differ. For mixed pages, try a short sample and compare the names, numbers, and Marathi words before processing the rest.\n\n### Can I rely on the output for a form or a certificate?\n\nUse OCR as a way to find or transcribe text. Compare any material value with the original image, and keep the original file for the official workflow. A PDF rebuilt with OCR may not retain signature verification or the interactive properties of the source."
  },
  {
    "slug": "powerpoint-notes-to-pdf",
    "title": "How to Save PowerPoint as PDF With Speaker Notes",
    "excerpt": "Export PowerPoint Notes Pages, check long speaker notes and hidden slides, and make the right PDF for the presenter or audience.",
    "category": "tutorials",
    "tags": [
      "ppt to pdf with notes",
      "powerpoint to pdf",
      "presentations",
      "print pdf"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "To save PowerPoint as a PDF with speaker notes, choose **Notes Pages** as the output layout before saving or printing to PDF. This layout typically gives you one slide and its corresponding notes on each page. Ordinary PDF export usually produces the slides by themselves, even when the PowerPoint file contains detailed notes. Open the resulting PDF and verify that the notes appear below the slide, including the last line on the longest notes page.\n\nFor a presenter, the right copy may contain notes that help rehearse a talk. For an audience, the right copy might be the slide-only PDF or a handout with space to write. Pick the intended reader before exporting. If you need both versions, label them clearly and check the actual attachments before sharing.\n\n## Pick the PowerPoint layout you need\n\n| Output | What the reader receives | Use it for |\n| --- | --- | --- |\n| Slides | Each slide on its own PDF page | Sending the visual presentation |\n| Notes Pages | A slide and its own speaker notes | Rehearsal, review or an approved speaker script |\n| Handouts | A compact arrangement of slide thumbnails | Printing or giving attendees room to write |\n| Outline | The presentation's outline text where supported | Reviewing a structure or text draft |\n\nSpeaker notes are content you enter for a slide. Blank lines next to a thumbnail in a handout are space to write during the session. A handout with three slides per page may be the right request for an audience, but it does not automatically contain the speaker notes typed in the slide editor. In a notes PDF, you should be able to locate a line that appears in the notes pane and is absent from the slide.\n\nReview the destination's requirements for paper size, page count, and acceptable notes. A presenter may want notes in large enough type to read at arm's length. A reviewer may prefer searchable notes on a screen. A conference organiser may expect a slide-only handout. Knowing which copy you are making will determine which features to inspect before export.\n\n## Export Notes Pages in PowerPoint on Windows\n\nOpen the desktop presentation and choose a slide with notes. Expand the notes pane and confirm that you can read the intended text. Choose a start and end slide if you only need part of the deck.\n\n1. Go to **File → Export**. Choose the PDF creation option if your version offers it, then open **Options** before publishing.\n2. Under **Publish what**, choose **Notes pages**. Set the range, and confirm whether hidden slides should be included if your version exposes that setting.\n3. Save the file with a name that makes the purpose clear, such as quarterly-update-speaker-notes.pdf.\n4. Open the new PDF. Review a slide with no notes, a short note, and a long note. Check their order and count against your selection.\n\nA second route is **File → Print**. Under the layout menu that usually shows **Full Page Slides**, choose **Notes Pages**. Select **Microsoft Print to PDF** if available, review the preview, and save. If you see only the slide in the preview, change the layout before saving. If the preview contains additional blank space under the slide but no notes, compare that slide's notes pane against a slide known to have notes.\n\nMicrosoft documents the [PDF export options](https://support.microsoft.com/en-us/powerpoint/training/save-powerpoint-presentations-as-pdf-files) and the [print layouts for slides and notes](https://support.microsoft.com/en-us/powerpoint/training/print-your-powerpoint-slides-handouts-or-notes). Menu names can vary by version. If native export lets you include accessibility structure, test whether the notes and slides reach the reader in a useful order.\n\n## Save Notes Pages from PowerPoint on a Mac\n\nOpen the deck in the desktop app. Choose **File → Print**. If the print window is compact, expand its details to reveal the PowerPoint layout controls. In the layout menu, choose the notes layout and check that speaker notes appear in the preview for at least one slide. Use the system PDF menu to choose **Save as PDF** and give the file a distinct name.\n\nIf your version shows a slide-only preview regardless of which document you opened, check whether you selected **Notes** inside the PowerPoint settings of the system print window. Pay attention to the print panel's selected paper size when the exported notes need to be shared as A4 or Letter. A widescreen deck can appear as a small rectangle on a portrait notes page, which is expected when the rest of the sheet is reserved for notes.\n\nOpen the new PDF in Preview or another reader. Search for a distinctive phrase from the notes. Review how long paragraphs break across lines and whether any text is clipped. If the PDF needs to be printed on a particular printer, verify the settings and print one representative notes page. A number of settings can change during that second print job, so review the printer's paper size as well as the original PDF dimensions.\n\n## Check what PowerPoint for the web offers\n\nIf you are working in a browser, the available print commands can differ from the desktop app. Microsoft's instructions list web options for printing slides, handouts and notes where supported. In the online PowerPoint interface, use the menu that specifies the notes layout if you see it, then inspect the PDF or print preview before saving. Using your browser's generic print command can print the editor view or a slide-only document, depending on the page.\n\nIf PowerPoint for the web offers a PDF download but it only includes slides, open the presentation in the desktop app to access the full Notes Pages controls. A shared view may omit a previously available export action or restrict printing. Follow the file owner's access and sharing rules. When you can edit a copy, test a single slide with a distinctive note before building the full version.\n\nThe [LazyPDF PowerPoint to PDF tool](/powerpoint-to-pdf) converts presentation slides. Use PowerPoint's notes layout for a PDF that includes speaker notes. See the [slide conversion guide](/blog/how-to-convert-powerpoint-to-pdf) for step-by-step help with a slide-only version, including font and layout checks.\n\n## Fix long notes before saving the complete deck\n\nA presentation can show all notes when you scroll through the editing pane, yet leave little room for them under the printed slide. The notes pane is an editing area, while Notes Pages is a printable layout. Check the longest note before committing to a page size. A speaker script of several paragraphs may need different spacing than a short reminder.\n\nIn a PowerPoint desktop version that offers Notes Page view, inspect the page that contains the most text. The view can help show how the contents fit around the slide thumbnail. Use Notes Master where appropriate to inspect shared placeholders, margins or font sizes. Edit a copy first and check whether the changes have the intended effect across slides. The space reserved for a header, footer, or large slide thumbnail may make a note look truncated.\n\nIf you cannot fit the text at a comfortable size, consider separating a full script from the notes PDF. A script document can have one heading per slide and flow onto a second page naturally. You can keep the slide references in that script, then give participants a compact handout. That works well when lengthy notes are meant for review and readability matters more than fitting each note on a sheet directly below the slide.\n\nCheck fonts, bullets and symbols. A thin line dotted in the editing view might disappear in print. A bullet with an embedded symbol might render differently after export. Use a test page with the longest text and most varied formatting. Review the exported PDF at a size useful for reading, then compare with the editing file.\n\n## Work through a six-slide training deck\n\nImagine a six-slide safety induction for a fictional workshop. Slides one through four are used in every session, slide five is marked hidden and contains a backup diagram, and slide six is a quiz. The presenter notes include a short reminder on slide two and a long checklist on slide four. The final notes PDF is for internal facilitators, and the audience PDF contains only the visible slides.\n\nFirst confirm the deliverable. For facilitators, decide whether to include the hidden slide intentionally. For the audience, export the slides that belong in the handout and confirm slide five is excluded. Then edit a local copy of the notes or inspect the existing notes for private prompts such as an unpublished answer. Do this before using the export command so the wrong version cannot be shared by accident.\n\nOpen the notes PDF and search for a test phrase from slide two, such as “Pause at the marked exit.” Go to slide four in the export and inspect the very last checklist line. Compare the quiz with its left and right margins. Finally verify the deck order via thumbnails. If your notes layout generated one page for each of the five selected visible slides, the notes PDF should have five pages. Leave enough time to verify any deliberate deviation, such as separate notes for the hidden backup diagram.\n\nOpen the audience version separately and inspect slide four. The checklist only belongs in the facilitator notes unless the publication owner chooses to include it. Different filenames, such as workshop-facilitator-notes.pdf and workshop-audience-slides.pdf, make that intent easy to see when attaching the files.\n\n## Review privacy and PDF features before sharing\n\nSpeaker notes can contain draft text, personal details, unpublished examples, timing reminders, or answers that belong only with the presenter. Review the included notes expressly for the audience you are sending them to. Hidden slides may contain extra information as well. Check the exported PDF itself because the visibility of a slide in presentation mode may differ from the export options you selected.\n\nFor a slide-only deliverable, open the final PDF and search for a distinctive private phrase that should have stayed in the source deck. Use that as one check, together with reviewing the visual pages and any comments, attachments or document metadata relevant to your publishing workflow. If you need to handle sensitive information that is already in a PDF, follow a [redaction workflow](/blog/how-to-redact-sensitive-information-pdf) where appropriate and verify that the underlying information is removed.\n\nA printable PDF is a static representation of the presentation. It will not reproduce a live animation, audio track or transitions. Links and searchable text can behave differently depending on native export and print to PDF. When a link matters in a handout, click it in the output. If the reader needs notes in a screen reader, try the final reading order or provide an accessible text version when required.\n\nFor a large file, check its bytes before sharing. If you decide to use [Compress PDF](/compress-pdf), use moderate settings and keep the original output. Search for a note and examine the smallest labels after compression. An image-only version may make a visually identical page less useful to a reader who needs to search or select the text.\n\n## Make a reusable export check for recurring presentations\n\nFor a course or recurring briefing, keep a short checklist with the revised deck. Name the audience, list the intended slide range, and record whether speaker notes and hidden slides are part of the output. Choose a test phrase from the longest speaker note and a slide that uses a distinctive font or chart. Each time the deck changes, inspect those parts in the saved PDF.\n\nSave the output into the folder used for the specific event or review. Keeping the rehearsal version alongside the source file and the participant version in the distribution folder reduces the chance of attaching the wrong one. Use the same version number or date across both files so the intended pair is easy to identify.\n\nWhen a colleague will do the export, share the editable source if authorized and describe which output they need. A note about the intended layout is more actionable than a filename containing only “final.” Tell them which representative page to verify so they can catch a slide-only export within a few seconds.\n\n## Troubleshoot the result\n\n**Only the slides appear.** Return to the source and choose Notes Pages in the export or print dialog. Search the new output for an exact line from the notes. If the text exists only as a slide comment, decide whether it should be moved to the notes or handled in a separate review copy.\n\n**The text is cut off at the bottom.** Open the long note in Notes Page view or inspect it in print preview. Try a readable change to the page layout or place longer material in a separate script. Check the beginning and end of the note after saving.\n\n**The slide looks too small on the sheet.** Check whether a portrait notes page was chosen intentionally. Compare a wider sheet or the slide-only layout if the visual needs to be the focus. If the slide stays in the notes layout, see whether changing the master geometry leaves enough space for both slide and text.\n\n**Some slides are missing.** Check the slide range and whether hidden slides were included. Compare the preview with the list of slides you actually wanted. Confirm that you selected the full set before exporting, especially when printing selected notes.\n\n**The comments appear but the notes are missing.** Comments and notes are different items in the presentation. Check the Notes Pages layout and the selected comment settings separately. For a final audience copy, review any comments that should remain private.\n\n## Frequently asked questions\n\n### Can I put three slides and their speaker notes on each page?\n\nThe standard Handouts layout and the standard Notes Pages layout serve different purposes. For three slide images plus their actual notes, design a handout in a document or layout editor, or use PowerPoint's available export-to-Word handout settings if they fit the task. Check that the final arrangement has enough room for the notes.\n\n### Can I save the speaker notes without the slides?\n\nIf you want a searchable standalone script, copy or export the notes into a text document and label them by slide. The regular Notes Pages PDF is designed to show the slide and the matching notes together. For a shared script, include headings and a clear reference to the slide when it helps the reader.\n\n### Can I remove speaker notes from a PDF I already saved?\n\nIf you have the original PowerPoint file, export a new slide-only PDF. This gives you the intended slides without needing to edit the notes layout. If you have only a notes PDF, cropping away the displayed note area may leave the text in the underlying file. Use an authorized redaction or reconstruction workflow if the notes themselves are sensitive."
  },
  {
    "slug": "rotate-alternate-pdf-pages",
    "title": "How to Rotate Every Other PDF Page After a Duplex Scan",
    "excerpt": "Fix upside-down back pages in a scanned PDF. Select odd or even positions, handle inserted covers, and verify the corrected download.",
    "category": "tutorials",
    "tags": [
      "rotate alternate pages pdf",
      "rotate pdf",
      "fix scans",
      "formatting"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "If every second page of a scanned PDF is upside down, select just those pages, rotate them by **180°**, then apply and download the corrected PDF. In a simple two-sided scan, the problem usually falls on pages 2, 4, 6, and so on. An extra cover sheet, discarded blank side, or merged attachment can shift the pattern. Look at the thumbnails before selecting all odd or all even positions.\n\nThe goal is to save the orientation in the file. A reader's Rotate View button may make the original look correct in your current window while leaving the file unchanged. The test is to open the new download in a separate viewer and check both the pages you changed and the ones you left alone.\n\n## Locate the first affected page\n\nUse the sequential position in the viewer's thumbnail strip. A document can have a cover followed by pages labeled i and ii, then a body that starts at printed page 1. The page that says 1 in the footer could be the fourth page in the file. For example, if the fourth thumbnail is the upside-down sheet, select thumbnail 4. The number printed on the page helps you check order, while the thumbnail position tells you what to rotate.\n\nStart by reading one recognizable heading on each of the first four thumbnails. Check around any cover, separator, or inserted page. Continue to the end, keeping an eye on intentionally landscape material. An upright table may be wider than it is tall. Use the orientation of its headers and axis labels to decide whether it belongs that way.\n\n| What the thumbnails show | What to select | Where to check again |\n| --- | --- | --- |\n| Every back side is upside down | 2, 4, 6, and the rest of the matching positions | Last sheet and any discarded blank back |\n| A cover was added before the duplex scan | Usually 3, 5, 7, starting at the first inverted back | Immediately after the cover and before attachments |\n| One page in the middle was removed | The matching positions before the gap, then inspect from the gap onward | The pages on both sides of the missing sheet |\n| Pages from several sources were merged | Affected thumbnails in each section | Each merge boundary |\n| Every page is sideways | The entire affected range | Landscape charts and inserts |\n\nIf a scanner skipped empty sides automatically, there can be multiple shifts inside one file. A page physically printed on the back of a sheet might move from an even position to an odd position. Mark the obvious corrections and check the ambiguous pages individually. The pattern you see is more reliable than the total page count.\n\n## Rotate selected thumbnails in LazyPDF\n\n1. Open [Rotate PDF](/rotate-pdf) and choose the original PDF. Work on a copy if the file is an important record.\n2. Wait for the thumbnails or identify pages from the numbered positions. The tool starts with **All pages** selected. Clear that selection before working with alternating pages.\n3. Click the thumbnails of the pages that need the same adjustment. For a regular even pattern, select 2, 4, 6, and so on. Verify the selected count and a few highlighted numbers.\n4. Choose **180°** in the toolbar if the selected pages are upside down. For pages that are sideways, check one page with **90° CW** or **90° CCW** before applying that angle to a group.\n5. Inspect the previews. If the wrong set moved, use **Undo** and correct the selection. Finish any pages that need a different angle as a separate group.\n6. Choose **Apply Rotation** and download the output. Open that specific file again. Inspect the first couple of sheets, the last sheet, and every place where the pattern changed.\n\nA 180° turn has the same result in either direction. Clockwise and counterclockwise are relevant when the top of a page points to the left or right. If the page title is hard to read in the thumbnail, zoom in on the source viewer and use a known feature, such as the top line of a letterhead. Rotate the preview only after identifying the direction and selected pages.\n\nThe tool applies the angle as a page rotation. That avoids rendering each entire page into a new image. An image-only scan remains an image after rotation. If you need to search an image-only document, finish the orientation checks and then use [OCR PDF](/ocr-pdf) on a copy. For the general workflow and the difference between temporary and saved orientation, see [how to rotate PDF pages permanently](/blog/how-to-rotate-pdf-pages-permanently).\n\n## Check the scanner's two-sided settings\n\nTwo-sided scanners and printer drivers may refer to flipping on the long edge or the short edge. Picture turning a portrait page in a book. Its binding runs along the longer edge. A portrait calendar with the binding along the top turns on the shorter edge. The setting that produces upright pages depends on how the physical pages are meant to be turned and on how the scanner feeds them.\n\nTest with two plain sheets. Put **Front 1** and a large up-arrow on the first side, **Back 1** and an up-arrow on the back, then repeat for sheet 2. Feed the sheets the same way you will feed the actual stack. Review all four sides, check the order, and record which duplex option worked. For landscape documents, use arrows again rather than assuming the portrait setting is correct.\n\nIf you scan fronts in one pass and backs in another, you may receive two separate files. The backs can arrive in reverse order depending on how the pages are turned before reinserting them. Fix sheet order first. Rotating positions in a file where the first half contains fronts and the second half contains backs does not interleave them. Keep a list of the actual sequence, such as F1, B1, F2, B2, and verify the matched pairs after you combine the scans.\n\nBefore rescanning a long archive, see whether the underlying image is already crisp. If the only problem is the orientation, page rotation avoids the work of rescanning and the variation from another scan. If the source also has severe cut-off text, blur, or crooked lines, a rescan of the affected pages can be a better starting point.\n\n## Work through an eight-page example\n\nImagine thumbnail 1 is a desk-made cover, and thumbnails 2 through 7 are three two-sided sheets. Thumbnail 8 is an upright attachment. The sheets were scanned so that the backs are upside down. The file looks like this:\n\n| Thumbnail | Contents | Adjustment |\n| --- | --- | --- |\n| 1 | Cover | None |\n| 2 | Sheet 1 front | None |\n| 3 | Sheet 1 back | 180° |\n| 4 | Sheet 2 front | None |\n| 5 | Sheet 2 back | 180° |\n| 6 | Sheet 3 front | None |\n| 7 | Sheet 3 back | 180° |\n| 8 | Attachment | None |\n\nClear All pages, select 3, 5, and 7, and then apply 180°. The correct count is three affected pages. Page 1 is odd but is outside the duplex scan's sequence. After downloading, check that pages 2 and 3 read as a pair, then do the same for pages 4 and 5 and pages 6 and 7. The file should still contain eight pages. The last attachment should face the same direction it did originally.\n\nNow suppose sheet 2's blank back was skipped. Its original position 5 disappears. Sheet 3 front moves to position 5 and its back to 6. The affected positions become 3 and 6. That breaks the odd-only pattern. If you had selected all later odd positions based on the first sheet, you could rotate an already-correct page.\n\nFor an index of changed positions in a larger archive, record the heading plus the number, such as “6 — Delivery receipt.” If someone later removes the cover, the heading still identifies the right page when the position changes.\n\n## Use page ranges for a consistent large file\n\nA desktop command-line workflow can save time if you already use qpdf and have verified the same parity throughout. With current qpdf range syntax, this command adds 180° to the even-positioned pages of a copy:\n\n    qpdf duplex-original.pdf --rotate=+180:1-z:even duplex-corrected.pdf\n\nThe **+** requests a relative rotation, adding 180° to the existing angle. The page range starts at the first page and runs through the last. The **even** modifier chooses positions 2, 4, 6, and so on in that sequence. In the example with a cover and an attachment, an explicit list such as **3,5,7** is more appropriate than a parity rule:\n\n    qpdf packet-original.pdf --rotate=+180:3,5,7 packet-corrected.pdf\n\nUse a different output filename and inspect it after the command. Tools can differ in whether an angle is relative to an earlier rotation or fixes an absolute orientation. For details on the exact option and supported ranges, consult the [qpdf command-line documentation](https://qpdf.readthedocs.io/en/stable/cli.html).\n\nFor long files with several parity changes, use explicit ranges or named per-section files. Test the command on a copy of a short representative sequence first. Do not apply a second rotation to already-corrected pages because the correction log was incomplete. Compare the new file against your list of affected positions and the original.\n\n## Distinguish rotation, ordering, and deskewing\n\nAn upside-down title at the bottom of the thumbnail usually needs a half-turn. A page that slants by a few degrees after being photographed needs deskewing or a cleaner scan. Quarter-turn tools cannot correct the small angle or perspective distortion you get when a phone is tilted. Rescan or adjust the source image before placing it into a PDF if the angle makes the text difficult to read.\n\nWhen a back side appears several pages away from its front, page order is also wrong. Use [Rearrange PDF Pages](/rearrange-pdf-pages) to put the pages in the required sequence. Confirm the new positions before selecting any alternating pages. If the problem came from physically feeding the reverse sides first, check whether the back-pass file itself is reversed.\n\nSometimes the page frame is horizontal but the text is already upright. That is a valid landscape page, common for diagrams and wide tables. Rotating all wide thumbnails into portrait can make a chart unusable. Check the baseline of the text to rule out this confusion.\n\nA PDF can contain a page rotation attribute, or the content can already be drawn sideways inside an unrotated page. Both can be fixed visually by rotating the page relative to its current appearance. Reopening the output in the recipient's viewer is useful when that viewer has its own auto-rotate or printing rules.\n\n## Recover when you selected the wrong half\n\nIf all the odd or all the even pages moved and you immediately see the mistake, use Undo in the rotation editor before applying changes. Clear the selection and start with two known problem pages, such as the back sides of the first and second sheets. This confirms that the correct selection is still in view after you change the angle.\n\nIf you already downloaded the wrong result, discard it from the current workflow and reopen the original. Doing another 180° correction to a file with mixed existing rotations can work mathematically, but it makes checking which pages were touched harder. For a 90° turn, the distinction between clockwise and counterclockwise creates another opportunity to apply the wrong angle. Repeating the planned operations from the source leaves a clear reference.\n\nWhen two people review a scan, describe the corrections by thumbnail position and a landmark on the page. A message like “back sides fixed” does not capture the pages omitted by automatic blank removal. A message that names positions 3, 6 and 8, together with their top headings, can be checked without reconstructing the feeder sequence.\n\n## Verify more than the view\n\nKeep the original file and give the corrected file a recognizable name. Close the source and open the saved copy in another reader if one is available. A viewer might remember how you rotated a document last time. A separate viewer is a quick check that the saved orientations are in the file.\n\nLook at consecutive pages in pairs and review the full affected range. If you have dozens of pages, start with every point where fronts and backs could change order, then inspect the remaining thumbnails. Ensure that page count and page order are unchanged. For a printed packet, test one double-sided sheet before sending the full file to the printer. That catches both document orientation and the printer's own long-edge or short-edge setting.\n\nWhen the PDF is searchable, search for a word from a corrected page and open the matching result. If the PDF carries annotations, links, or fillable fields, click a representative example in the copy. Save an unchanged original when the file carries a digital signature, because changing the file can affect signature validation. Ask the issuing party for a correctly oriented signed copy if their verified signature is required.\n\n## Frequently asked questions\n\n### Which pages should I select after adding a cover?\n\nLook at where the first inverted back side lands. If page 1 was an upright front and page 2 was upside down before adding the cover, that upside-down page will usually become position 3. The cover itself stays upright. Exclude any appendices or inserts that did not go through the same scan.\n\n### The PDF is upright on screen but prints upside down on the back. What changed?\n\nIf only the printed side is wrong, inspect the printer's duplex flip setting and test a single sheet. A digital file with upright back pages can still print incorrectly when the printer flips along the wrong edge. Avoid changing an already-correct PDF solely to compensate for a printer setting.\n\n### Why did my change disappear after reopening the file?\n\nYou may have rotated the viewer's display or reopened the input. In LazyPDF use **Apply Rotation** and download the result. Confirm the filename, then open the downloaded copy independently and check the relevant page pair.\n\n### Can I rotate every other page without reducing image quality?\n\nPage rotation can change the orientation without resampling the image each page contains. Avoid exporting the whole PDF as a fresh scan or image-based printout when the page rotation alone is enough. Verify the result and preserve the original file."
  },
  {
    "slug": "pdf-form-fields-disappear",
    "title": "PDF Form Fields Disappear After Saving? How to Recover Them",
    "excerpt": "Find out whether blank PDF form fields still contain your answers, recover the filled copy, and check that the entries stay visible.",
    "category": "tutorials",
    "tags": [
      "pdf form fields disappear after saving",
      "forms",
      "flatten pdf",
      "pdf troubleshooting"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "If PDF form fields look empty after saving, open the saved file from your Downloads or Documents folder in a desktop PDF reader. Click one of the apparently blank fields. If your entry appears when you click it, the answer may still be stored in the PDF even though the reader cannot draw it correctly. If the field remains empty, check the exact filename and see whether the original editing tab still contains your answers before closing anything.\n\nThis distinction tells you whether to resave the existing data or refill a fresh copy. Test in a second reader before sending. If the recipient accepts a fixed, non-editable copy, flatten a verified filled version after the values display correctly. Keep the editable PDF for your records.\n\n## Protect the only copy that may contain your answers\n\nKeep the viewer or browser tab open if it still displays your answers. When you download a PDF that was opened from a website, you may get the original template, a copy with edits, or a file you previously downloaded with the same name. The browser may add a number to one filename. Find the exact file and note when each version was saved. Do not assume that the newest copy contains the answers just because it looks recent.\n\nKeep three distinct files when possible. Use the untouched template as your starting point, an editable working copy for recovery, and a final copy for the recipient. A name such as workshop-registration-filled-v2.pdf is easier to check than form (3).pdf. If the copy was saved in a temporary email or web preview, use the application's Save As command to put it in your own folder.\n\nIf you cannot resave the editing session, capture critical answers in a separate local document where appropriate. For a simple practice form this might be a few sentences. For a document that contains personal records, use a location you are authorized to use and avoid storing extra copies in an unapproved cloud service. Transfer answers only to the matching fields on the clean template.\n\n## Match the symptom to the next step\n\n| What happens in the saved copy | What it suggests | First action |\n| --- | --- | --- |\n| Text appears when you select the field, then disappears | Stored value with missing or incompatible appearance | Try a compatible reader and resave a copy |\n| The previous answers are visible only in the original tab | Edits may never have been written to the local file | Use the viewer's save option for the version with changes |\n| All boxes are visible but none takes a cursor | The form may be flat, flattened, protected, or unsupported by this viewer | Test the issuer's original in a desktop reader |\n| Text shows on screen, but a drawn check mark or note is absent from the print preview | The print job may be hiding annotations | Review print settings and check the mark type |\n| A few characters show as boxes or disappear | The chosen font or appearance may not support those glyphs | Test the same field in a compatible viewer |\n| Only the last part of a long answer is hidden | The answer exceeds the visible area or the field has a length limit | Click the field, check the complete value, and follow the form's limits |\n\nCheck more than one kind of field. A name field, multiline address, radio button, and date field can behave differently. A rapid test that only looks at the largest label on the form can miss a whole group of blank answers. Use data you can safely verify, especially on a practice copy of the form.\n\n## Why stored values and visible text can disagree\n\nAn interactive PDF can store a field value separately from the graphics used to show it. The value is the answer. The graphics are often called an appearance. A viewer can read the value when the field is selected while it relies on the saved appearance when displaying the page normally or preparing to print. A viewer that edits one part without keeping the other in sync can produce an apparent blank.\n\nOther mismatches look similar. A font may be unavailable in one viewer. A checkbox can have an on-state name that differs from another form's checkbox. When a form is assembled from duplicated fields with the same name, the application may treat their values as linked. A browser preview can also support basic fields while struggling with a form that uses specialized behavior. Finding the cause precisely is useful, but for a one-time submission the most practical test is a clean copy saved by a compatible viewer and reopened before sending.\n\nThe [qpdf documentation](https://qpdf.readthedocs.io/en/stable/cli.html) describes why mismatched field values and appearances matter during flattening. [Adobe's Reader guide](https://helpx.adobe.com/reader/desktop/fill-forms.html) covers saving completed forms and the different ways a PDF form can be printed.\n\n## Resave a form when the answers are still present\n\n1. Open the saved PDF from disk in a desktop reader that supports the form. If the issuing organization names a reader, start there.\n2. Click an affected text field and check whether the answer is complete. Test a check box and a date field as well if the form has them.\n3. If the data is present, try saving a separate copy from that reader. For unsigned forms and where you are allowed to change data, re-entering an affected value can prompt some viewers to redraw the field. Do not change values in a verified signed record.\n4. Close the new copy and reopen it. Read the entries without clicking each field and inspect print preview if the recipient will print it.\n5. Confirm the result in a second reader or the intended destination's preview when available. If the values still disappear, refill a new copy of the original template using the compatible reader.\n\nIf you own the form, test the template itself with representative entries. A text box may need more room for long values. Use the form editor's appearance settings to ensure sufficient color contrast and appropriate type size. For multilingual text, verify a few real characters in the allowed script and check the appearance in the intended environment. Adobe explains options for fonts, color, size, and field appearance in its [form field settings guide](https://helpx.adobe.com/acrobat/desktop/work-with-pdf-forms/customize-form-fields/field-settings.html).\n\nIf the reader can export field data and you have many answers to recover, a data-only export and import may be possible. The recipient or form designer may need the matching template, because values are assigned by field name. Test it with a harmless copy and compare every required value after import. A standalone data file has a different purpose from the completed PDF and should only be sent if the recipient requests it.\n\n## Refill when the form is genuinely empty\n\nDownload the untouched form again from the issuer's known source. Save it to a folder and open it directly in a suitable reader. Enter a practice value in an unsigned field, save a test copy, and reopen it before spending time on a multi-page application. If the test works, discard the test copy from your workflow, open a clean version, and enter the actual answers.\n\nUse controls that belong to the form when the recipient needs machine-readable values. A text overlay placed over a non-interactive box can look right on screen while the underlying field remains empty. If the issuer accepts a flat form, a text overlay can be a workable way to add a visible answer. Check the required submission method before replacing an interactive fill operation with an annotation.\n\nIf the file won't accept text at all, test whether the original supports interactive entry. Press Tab after selecting a field and look for the next field. A paper form scanned into a PDF has no interactive boxes by default. An already-flattened copy also behaves like ordinary page content. For those cases, see [how to fill out a PDF form](/blog/how-to-fill-out-pdf-forms-online) and check whether you are expected to submit a visible copy or a specific editable form.\n\nSome special forms are designed for a specific reader, including certain dynamic XFA forms. For those, use the issuer's supported workflow or request another format. Converting the file to an image can remove the parts that make the form work. If a download preview only displays a notice to use a different reader, save the original bytes and verify the actual local file before making any edits.\n\n## Diagnose entries missing from a printout\n\nIf the saved PDF displays correctly until you print, use the print preview to find whether the omission starts there. Acrobat's **Comments & Forms** options can include document contents and field data, add comments and other markups, or print only entered fields. The choice matters when the visible content is a freehand mark or a comment. For applicable versions, see [Adobe's instructions on printing PDF forms](https://helpx.adobe.com/uk/acrobat/desktop/work-with-pdf-forms/share-forms/print-forms.html).\n\nThink of an expense form filled out in a reader. The amount and date are actual form entries, but a note beside a receipt is a comment. A print job can show the amount while omitting the note. If a handwritten tick was added with a pen tool, it may also be a markup. Changing the print option can include it when the saved mark exists. A blank preview in several readers may mean the data or appearance still needs repair.\n\nTest one page before printing a multi-page packet. If the printer and preview disagree, change one setting at a time so you can tell whether you fixed the field visibility or simply switched layouts. A copy saved from the print dialog is useful for visual review if your workflow permits it, but cannot replace an editable form when the recipient needs to read its fields automatically.\n\n## Make a fixed copy only after the form reads correctly\n\n[LazyPDF Flatten PDF](/flatten-pdf) can turn supported interactive form fields into visible page content. Start with a copy in which the answers are already correct. Select the form-fields mode if you want to keep normal page content and make the field entries static. If the tool reports no interactive fields, the document may already be a plain PDF or may contain only annotations. Read the [flattening guide](/blog/how-to-flatten-a-pdf) to compare the available modes.\n\nA full visual export creates pages from images. Interactive fields, digital signatures, and original selectable text do not carry over in that output. The forms-only mode has a different purpose. Verify its result by opening the file and checking that all required field contents are visible and the fields are no longer editable. Test search on ordinary text if you need that function. Confirm separately whether a drawn note outside the form fields was kept.\n\nKeep the unmodified original if the form is digitally signed. Changing or printing the document into a new PDF can affect signature verification. If a recipient needs a smaller, printable, or flattened copy with a valid signature, request the appropriate signed version through their procedure.\n\n## Test a new template before distributing it\n\nIf you prepare a reusable form, build a sample with fictional values long enough to exercise the layout. Use a short name and a long name, a multiline address, a date with the expected separators, and one selected option in each radio-button group. Make a filled copy in the reader people will use. Reopen it with nothing selected, then check the print preview.\n\nSend the fictional sample through the exact handoff the form will use. Open an attachment from the recipient's view, or upload the sample to a test slot if there is one. This can uncover a preview that downloads the blank form or a workflow that strips an annotation. For fields that need to support local languages, try representative punctuation, numerals and scripts in the actual font. The person filling the form should know if long entries must fit a certain number of lines.\n\nWhen you correct the template, publish the new copy to the same location where users normally get the blank form and update any version information you use. Keep the old copy available for investigating submissions already in progress. A completed sample with made-up answers is enough to show expected behavior without using anyone's real data.\n\n## Verify a submission with representative entries\n\nFor a five-page registration form, test one item from each type before submission. Check the stored name, the entire multiline address, the selected option in the only-choice group, the exact date, and any attachment list. Compare the visible answers to the version you entered. A field that looks right while active may be blank when your cursor moves away.\n\nLook at the longest field in print preview. When text continues beyond the visible area, the PDF can contain the complete answer while the recipient sees only the first portion. Follow the allowed response length or ask the issuer about providing an additional page. Reducing the font to unreadably small type can leave the same practical problem.\n\nThen reopen the saved version by its filename. If the recipient's form contains a required submit button, use the issuer's instructions before flattening, printing, or attaching the PDF separately. Compare page count, identify the correct version in the destination, and keep the original and submitted copy separately.\n\n## Frequently asked questions\n\n### Are my answers gone if they appear when I click the fields?\n\nThey are likely still stored in the file you have open. Reopen the saved local copy to confirm the answers survive closing the editor, then use a compatible reader to save a portable version. Verify the fields when they are inactive.\n\n### Why does a checkbox look empty when the text fields work?\n\nA checkbox may use a separately defined appearance for each state, or the visible mark may be an annotation added by hand. Check the saved form in a compatible viewer and review the print settings. If you maintain the form, test both checked and unchecked states using the actual template.\n\n### Can I recover the interactive fields after flattening a form?\n\nThe flattened copy contains fixed page content instead of the original interactive fields. Return to the editable backup or a fresh template to change answers. Keep the fixed copy only as a visual record when the recipient accepts it."
  },
  {
    "slug": "pdf-signature-invalid-after-editing",
    "title": "How to Validate a PDF Digital Signature After Editing",
    "excerpt": "Check the signed version, compare edits, and diagnose an invalid PDF digital signature, a certificate trust warning, or a missing signature.",
    "category": "security",
    "tags": [
      "pdf signature validation",
      "digital signature invalid",
      "sign pdf",
      "pdf document integrity"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "If a PDF digital signature shows as invalid after you edit the file, open the original signed PDF and the edited copy in a PDF reader that validates certificate signatures. Check the signature status in both versions and compare the signed revision with the current one. If the original validates and the edited version reports disallowed changes, obtain a corrected file signed through the issuing party's normal process. Drawing or pasting the same signature on the edited page cannot restore the original verification.\n\nWhen an original also shows a warning, read the cause before concluding that the data changed. A reader may report that it cannot establish trust in the certificate, confirm a timestamp, or obtain revocation information. Those conditions call for different checks than a message that the signed content was altered.\n\n## Inspect the signature in the original file\n\nFind the copy you originally received from the signing service, issuer, or approved storage system. Keep that file as it arrived. Work with a separate copy for inspection. If you only have a PDF exported from a portal preview or downloaded through a print command, return to the source and obtain the original signed PDF where available.\n\nOpen it in a desktop reader capable of validating PDF certificate signatures. In Acrobat, inspect the **Signatures** panel and select the relevant signature, or use the signature badge when it is available. Review the signature properties and save or record the precise message for troubleshooting. Adobe explains the reader controls in its [digital signature validation guide](https://helpx.adobe.com/acrobat/desktop/e-sign-documents/manage-digital-signatures/validate-digital-sign.html).\n\nCheck how many signatures you see. A single page can show a visual mark from one individual while several later signature entries appear in the panel. Another signature can validate a later revision of the same file. A status icon at the top of the viewer may summarize a mix of results. Read the details for the signer and revision you actually need to verify.\n\nIf the reader shows no certificate signature, check whether you have the correct file and whether the signing process was intended to create one. A visible signature image, handwritten mark, or typed name can be part of an electronic signing workflow without being a PDF certificate signature. A third-party service may also use a different evidence record. Start with the documents the signing service actually produced.\n\n## Treat each kind of warning differently\n\n| Observation | What to investigate | First action |\n| --- | --- | --- |\n| Original validates, edited file reports disallowed changes | The edit or export changed the signed file | Compare revisions and obtain a newly signed correction |\n| Signature is present, but the signer's identity is unknown to the reader | The certificate chain or approved trust settings | Verify the expected signer and trust requirements through the issuer |\n| Reader cannot check a timestamp or certificate status | The reader's access to verification information or its supported format | Check the same original in the approved verification environment |\n| Signature is visible on the page, but the signature panel is empty | The mark may be an image, or the file could be an exported visual copy | Obtain the original file and check the signing service's record |\n| Several signatures have different results | Different signing revisions, certificates or conditions | Inspect each signature and the latest acceptable revision |\n| Original and edited copy both show the same problem | The original validity or verification setup needs review | Verify the unchanged source before diagnosing the edit |\n\nStatus wording varies across reader versions and signing systems. Describe the exact observations when you ask the issuer for help. Include where the original file came from, whether it was downloaded directly, the relevant signature entry, and whether the reader could identify a signed revision. Keep confidential document contents out of ordinary support messages unless the recipient is authorized to receive them.\n\n## Compare the signed revision and current revision\n\nA certificate signature is associated with a specific signed revision. A viewer may let you open that version and compare it with the file as it exists now. In Acrobat, open the Signature panel and look for **View Signed Version** or **Compare Signed Version to Current Version** where those controls are available. See [Adobe's signed version comparison instructions](https://helpx.adobe.com/in/acrobat/desktop/e-sign-documents/manage-digital-signatures/compare-versions.html).\n\nRead the changes the validator reports. A side-by-side visual comparison can help you spot a different amount, a replacement page, or a freshly drawn annotation. A visual comparison does not determine whether the PDF's underlying content changed or whether the validator permits the modification. The signature details tell you how the validator treats the current revision.\n\nA PDF can support later changes under a certification policy. Depending on the policy and the reader, permitted actions might include filling defined fields or adding a subsequent signature. The policy can restrict other edits. Adobe describes these settings in its [certifying PDFs guide](https://helpx.adobe.com/in/acrobat/desktop/e-sign-documents/manage-digital-signatures/certify-pdfs.html). Follow the workflow originally set by the issuer and check validation again after the permitted action.\n\nIf the file has several signatures, compare the one relevant to the revision you must verify. For an internal approval, the last signature might be meaningful only if it follows an earlier, valid approval. A single valid signature does not establish that every required person signed the same intended content.\n\n## Identify the operation that affected the file\n\nCommon PDF operations can rewrite the document or build a new one. Merging a signed PDF into a packet, compressing it, flattening it, exporting through print, producing OCR pages, or replacing content can affect the original signature verification. The outcome depends on the operation and the kind of signature.\n\nTrace the path the file took. Links copied from an email might open a web preview. Clicking Print can build a visually similar copy. Downloading another copy from the signing service can restore the original when it is still available. Compare exact filenames, sizes and the signature panel for each revision. If you are comparing two local files, a file hash can help establish whether the bytes match your known copy. It does not establish who signed the file. Signature validation is a separate check.\n\nSuppose a supplier delivered a digitally signed five-page packet. You merged a one-page cover into it and sent the combined PDF to a colleague. Your colleague sees the visual signature on the last page but cannot find it in the signature panel. Ask them to open the unmerged copy from the supplier and validate that file directly. Send the signed original alongside the cover when the workflow accepts separate files. If a combined signed PDF is required, obtain it from the appropriate signing process with the cover included before signing.\n\nIn an approval workflow where a later edit is permitted, keep the source version and save the result using the reader and controls the issuer supports. Reopen it and verify all relevant signatures. If an allowed entry still changes the validation outcome, the way the application saved it could differ from the intended workflow. Consult the person who owns the form or signing process.\n\n## Request the right corrected copy\n\nIf the content needs to change, identify the correction clearly and send it to the person or organisation authorized to issue the document. Quote the reference or page number and indicate which value or page needs revision. Request a complete, corrected PDF from their approved service so the signature applies to the version the recipient will use.\n\nFor a file that must remain signed while under an upload limit, ask for a signed copy generated at an acceptable size. The issuer may be able to reduce source images, change export settings, or split attachments before signing, depending on the requirements. Compressing a signed output after the fact can change its integrity check. Keep the original signed file available until you know which version was accepted.\n\nFor a printing workflow, you can sometimes keep a visual copy for the printer and the original verification copy for the destination that needs to check the certificate signature. Label the visual copy by purpose. A physical printout or PDF created through a virtual printer has a different role from the original digital file. If the recipient insists on a verified digital signature, supply the original file or the properly signed revision.\n\nIf you are preparing a document yourself, make content changes first. Review the pages, attachments, and fields then apply the certificate signature through the approved system. After signing, save a separate copy and reopen it to verify the exact output. For a visible typed or drawn mark where that is what the recipient asks for, see the [LazyPDF visual signature guide](/blog/how-to-sign-pdf-online-securely). The [signature comparison guide](/blog/electronic-signature-vs-digital-signature) explains the difference between a visual signing step and a certificate-based verification step.\n\n## Check trust or timestamps using the unchanged original\n\nA validation message about trust calls for checking the certificate and signing environment. Use the issuer's approved verification instructions and confirm whom you expect to have signed the document. When a reader cannot build a certificate chain or verify certificate status, ask the relevant signing provider or support team to check its configuration. Do not add an unknown certificate as trusted solely to remove a warning.\n\nA displayed date on the page may be text someone supplied. A trusted timestamp is separate information the validator may check. If one reader cannot confirm it, inspect the exact message and try the approved validation route for that type of document. A file can open and display the expected signature mark even when one of the checks remains unresolved.\n\nIf two readers report different statuses, record the versions, operating environment, and files opened. Check that both readers are evaluating the same signed revision. A phone or browser preview often focuses on whether the file can be displayed and may present limited signature detail. Use a validator that supports the signing method and the recipient's verification requirements when determining whether to use the file.\n\n## Work through two similar-looking cases\n\nConsider an internal purchase approval with a signed total of 12,450 and a corrected total of 12,540 in a later PDF. The original validates. The revised copy still displays the signature image but reports a document change. Confirm that the corrected amount is intended, then route a new version through the authorised signer. In this case, a version comparison can show the change, but the revised total has to appear in the revision the signer actually approves.\n\nIn a second case, the same untouched copy opens on two machines. One machine recognises the issuing certificate, and the other returns a message about trust. The current PDF agrees byte for byte with the copy received from the signing service. The issuing workflow or recipient's approved validator can resolve the trust question. The symptom does not justify changing a dollar amount, page, or visual signature.\n\nA third case can occur when you downloaded a PDF from a browser, only to discover the viewer had printed the page into a new file. The printed copy shows the signature visually. The directly downloaded original shows an entry in the signature panel. Use the latter where certificate verification is required and keep the print version only for an authorised visual purpose.\n\n## Write a verification note someone else can repeat\n\nFor an internal review, record the filename, source, signer you expected, and the exact validation message. Record whether you opened the signed version from the panel and whether the edited file differs in page count or a specific value. If you requested a correction, attach the reference used in your normal process so the issuer knows which revision to produce.\n\nUse a verification note to describe what the reader showed, with any issue still open. For example, “Original packet, signer entry for Service Desk, signed revision displays a total of 12,450. Version with 12,540 sent back for signing” is actionable. Someone else can repeat the comparison without assuming that a screenshot of a check mark verified a different file. Leave passwords, certificates, personal information, and copies of confidential documents in the approved record system.\n\n## Verify the file you are about to send\n\nOpen the final attachment directly from the folder where you saved it. Look up the expected signer, the relevant signed revision, and any modifications the verifier identifies. Check the whole document's page count and one or two distinctive page values. When a newly signed correction is issued, confirm it contains the corrected value and that the signature status applies to that revision.\n\nUse the receiver's approved verification workflow if they provide one. A local check makes it easier to find delivery mistakes early, but a recipient may ask for particular formats or approved signers. If your workflow includes a signing audit trail, attach or transfer it with the original only when the recipient requests it. Keep signed originals and working copies where permitted, with names that match their roles.\n\n## Frequently asked questions\n\n### Does a visible signature prove the PDF is still valid after editing?\n\nThe appearance is an element you can see on the page. To assess a PDF certificate signature, inspect the signature entry associated with the relevant revision. A visual copy can carry the mark even when it does not carry verifiable signature data.\n\n### Can I fix an invalid signature by saving the edited file again?\n\nSaving the edited file will not make the original signer verify the changed content. If the changes are disallowed and the edited contents are the intended version, the file needs to go through the authorized signing process again.\n\n### Can I add a cover page or OCR after signing?\n\nThose operations often rewrite a document or produce a new one. Preserve the source and check the issuer's instructions. When the delivery requires a signed file containing the added material, prepare the whole document first and obtain that signed version.\n\n### What if a later signature is allowed?\n\nThe original certification settings and document workflow govern which additions are accepted. Use the approved signing tool, open the saved file, and inspect each necessary signature and the final revision. If any validation is unresolved, check with the issuer or verifier responsible for accepting the file."
  },
  {
    "slug": "make-existing-scan-searchable",
    "title": "How to Make a Scanned PDF Searchable and Keep the Original",
    "excerpt": "Add an OCR text layer to an existing scan. Test copied text, page appearance, and search results before you share the searchable PDF.",
    "category": "tutorials",
    "tags": [
      "make scanned pdf searchable",
      "searchable pdf",
      "ocr",
      "scanned pdf"
    ],
    "authorSlug": "lazy-pdf-team",
    "publishedAt": "2026-12-17",
    "content": "To make a scanned PDF searchable, add an OCR text layer and save the result as a separate file. OCR reads the characters in each page image, then a PDF reader can use the recognized text to find words and copy passages. Choose an OCR method that preserves the visible page as closely as your use requires, and keep the unmodified scan in case you need to check a word, compare versions, or prove what the input looked like.\n\nIn [LazyPDF OCR PDF](/ocr-pdf), choose **Searchable PDF**, select the document language, and open the output to verify several known phrases. LazyPDF recreates the visible pages from rendered images. If you must preserve the original embedded page images or existing interactive features, check the options in a desktop OCR tool that supports your workflow. In every case, keep the original separately.\n\n## Find the pages that need a new text layer\n\nSearch for a distinctive word printed on the first visible page. Try another word in the middle and another near the end. Select a line and paste it into a plain-text editor. If the words survive in the right order, that page already has useful text. If the viewer selects the whole page as an image, or search misses every clearly visible term, the page probably needs OCR.\n\nSearch alone is not enough. A scan can have an earlier OCR layer that recognizes some words poorly. A PDF with a bad text mapping can also display fine while the text you copy is nonsense. In either case, inspect the extracted line against the page before deciding whether an OCR pass will help. If a text run already contains accurate characters and reading order in the source PDF, keep that source text when possible.\n\nSome documents combine digital text and scans. A manual may have a generated index and several scanned inserts. Applying image-based recognition to the whole PDF would rebuild the working pages as well as the pages that need it. If your OCR application can skip pages that already have text or limit recognition to a range, use this to target the scanned pages. Verify the output's bookmarks, links, document structure or forms where those features matter.\n\n## Choose a workflow that matches the document\n\n| Source | Approach | How to confirm the result |\n| --- | --- | --- |\n| Image-only scans for local reference | Create a searchable copy | Find words and inspect image clarity |\n| Scan whose exact visuals must be kept | Use a desktop mode that retains the original image where available | Compare dimensions, images and relevant details |\n| PDF with both selectable text and scanned pages | OCR the scanned pages with page ranges or skip-existing-text support | Check a digital page and a scanned page separately |\n| Signed or certified PDF | Retain the unmodified signed file and make a reference derivative if allowed | Validate the source and label the OCR version clearly |\n| Diagram-heavy document | Preserve the image for context and correct any OCR text you will reuse | Review captions, labels and numerical values by hand |\n| Accessibility deliverable | Add text and test reading order and structure | Read with a screen reader and inspect tags and headings |\n\nA text layer and an image layer have different jobs. The image gives a reader the original-looking page. The text makes it possible to find words and copy them. Replacing the whole image with editable text may change the look, even when the words are correct. A searchable-image workflow preserves a visible scan and places recognized text separately for search. Its potential image-processing options still matter, so review the saved output.\n\nFor a document with private information, keep the original and derivative within the device and storage locations your workflow allows. Searchable copies expose text to applications that index PDFs. The OCR layer can include names, amounts and reference numbers even if you have no plans to extract them manually. Use the appropriate handling instructions when sharing the copy.\n\n## Make a searchable copy in LazyPDF\n\n1. Open [OCR PDF](/ocr-pdf) and select an existing scan. If the paper orientation is wrong, correct it on a working copy first with [Rotate PDF](/rotate-pdf).\n2. Choose the main document language. If the language menu provides an option to also recognize English, use it when the same pages contain English alongside the other script.\n3. Pick **Searchable PDF** as the output and run OCR. The language models may download on first use.\n4. Open the saved PDF from the download folder. Search for a distinctive word from the cover, another from the middle, and one from the last page.\n5. Select an entire line from a scan page and paste it into plain text. Compare the spelling, spaces, and ordering with what you see on the page.\n6. Review the visual quality, page count and orientation. Keep the original next to the searchable reference copy.\n\nThe tool reconstructs the pages from rendered images with OCR text. Inspect small labels and graphics to confirm the result is good enough for review. This output does not retain existing interactive form fields, digital signatures, or working links from the original. If those functions matter, choose a workflow that preserves the necessary content and verify it before handing it off.\n\nWhen you only need to edit the recognized words, choose **Plain text (.txt)** or keep the TXT output alongside the searchable PDF. Use the PDF as the visual reference when correcting the text. For a scan in Devanagari, the [Marathi OCR guide](/blog/ocr-marathi-scanned-pdf) covers mixed-script setup and character checks.\n\n## Keep the page image close to the source\n\nA searchable image can be made by adding recognized text behind the visible page. Desktop OCR tools may provide multiple output modes, including one that aims to retain the image without replacing visible words. For example, Adobe documents OCR under **Scan & OCR** and the options for page range and recognition language in its [guide to recognizing text](https://helpx.adobe.com/acrobat/desktop/create-documents/scan-documents-to-pdfs/recognize-text.html). Look at the actual options your application's version offers before running the job.\n\nChoose an option that preserves the appearance if a stamp color, handwritten correction, or technical detail must remain visible. If the tool offers deskewing, background cleanup, or image compression, decide whether the change is acceptable. Automatic cleanup can make a faded typewritten document easier to read while muting a faint annotated margin. Test a page with those details before processing the full file.\n\nFor retention of the exact original file, preserve that file untouched. Even OCR software that keeps the visible page image will change the PDF's bytes by adding text and possibly changing structure. When you need a way to identify the original unambiguously, preserve the source filename, stored version and relevant reference in the original record system. Label the searchable derivative so it can be matched with that record.\n\nKeep the unmodified signed original when relevant. OCR is a modification or a new rendering, depending on workflow. Check and validate the signed source separately. If the derivative looks like a signed document, label it clearly so a reader knows which copy to use for verification.\n\n## Test the hardest page before processing everything\n\nSelect a representative sample that includes dense text, faint print, and a page that differs from the rest. A 60-page history booklet may have clean body text, a double-column appendix, and a faded map. The main pages can recognize easily while the map labels become unusable. Start with the pages where a bad result would affect your intended use.\n\nRecord three strings before recognition. For a fictional facilities register, use a title such as “Maintenance checklist,” a line with a hyphenated reference “RM-014,” and a row with a date “07/06/2025.” Choose strings you can verify visually. If a search for the reference fails, paste the line and compare the original letters to the result. A capital O could have been read as a zero or a dash as a space.\n\nTest a line that spans columns. OCR software may read across the two columns when the reader expects text down the first and then down the second. A successful search for a label cannot prove that the passage is easy to copy. This matters when the output feeds a report, a spreadsheet, or assistive technology.\n\nCompare the exact places where the changes might matter visually. Zoom to the smallest line you expect a reader to use. Inspect highlights, small stamps, corner marks and formulas. Verify date references and totals against the image in the saved copy. If the result is worse than the input, try a cleaner source scan or a desktop setting that treats images differently.\n\n## Check the first, middle, and last pages on a practice packet\n\nBuild or obtain a harmless practice scan of three ordinary pages. Place a distinct label on each one, such as “Reference alpha,” “Reference bravo,” and “Reference charlie.” Put each label on a different part of its page and include a date formatted as your workflow normally uses it. Scan all three pages as one PDF. Before starting, check that the original image-only scan gives no hits for the three labels in your reader.\n\nRun OCR, then search for the labels again. Observe which pages each match selects and whether the highlight sits over the intended word. Copy a label and paste it into a text editor. Compare spaces and punctuation. Check that all three scans still display in the original order. If you use enlarged type in the practice sample, add one smaller label to make the test relevant to everyday scans.\n\nFor a real packet, repeat the same pattern using words from multiple pages. A result like “I found the first title” says little about a long archive. A list that captures the pages checked makes it easier to hand off the searchable copy. If a searchable PDF becomes a recurring process, test with the same practice scan after changing the tool, settings or language models.\n\n## Resolve common problems after OCR\n\n**Words search correctly, but content copies in the wrong order.** Check the columns or table. Extract the text from smaller regions if possible and reconstruct the intended order. For an accessible application, verify the final reading order rather than relying only on visual layout. [W3C's OCR technique](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF7) includes checks you can use to assess the usable text.\n\n**Text appears duplicated when pasted.** One page might already have text plus an older OCR layer, and a new layer may cause duplicate extraction. Return to the original and see whether your tool has a way to skip pages with text or replace existing OCR according to the document. Review the extracted text before processing the rest.\n\n**Search works in one reader but fails in another.** Check which version each reader opened, whether both readers have loaded the complete file, and whether the search input uses the same spelling. Special dashes, symbols, and line endings can break an exact phrase. Try a distinctive word, then inspect what the reader can copy.\n\n**The searchable result is much larger.** Compare its image sizes and quality against the source. Creating new rendered pages can use more bytes than a tightly encoded source scan. If a size cap matters, explore an output setting that retains image encoding or use [Compress PDF](/compress-pdf) with a text-preserving strategy and recheck the result. Reduce only as far as your content remains usable.\n\n**Signatures or links are missing.** Reopen the original file and verify the exact feature there. If the visible copy needs an original certificate signature, use the original signed file or have the required document signed appropriately after production. Links may need to be preserved by a different export mode, or recreated in an editable source before publishing.\n\n**Recognition misses a faint mark or entire line.** Look for glare, blur, skew, low contrast or a hard crop. If the source image never contained a readable line, OCR cannot recover it reliably. Rescan under better conditions or transcribe the necessary detail against a clearer source.\n\n## Decide what you will keep and share\n\nIf the office needs a searchable working copy, store one alongside the unmodified original with distinctive filenames. In the working folder, make it clear which copy should be searched and which copy preserves the source. When uploading the final derivative, confirm the site or recipient accepts that file type and version and open the saved upload preview when available.\n\nIf the document will support a data import, derive a checked TXT or structured copy and retain a reference to the page it came from. Copy important identifiers carefully. A dropped leading zero can be as consequential to the resulting table as a misread number. Reserve automated extraction for fields that have passed the quality checks your workflow requires.\n\nIf the file is for public accessibility, check what users need beyond searchable words. Headings, language, reading order, table headers and alternative text affect usability. Some scanned documents need substantial remediation or a well-structured text equivalent. See [PDF accessibility and screen readers](/blog/pdf-accessibility-tagged-pdf-screen-readers) to identify the work beyond OCR.\n\n## Frequently asked questions\n\n### Will making my scan searchable change how it looks?\n\nIt depends on the method and settings. A searchable-image method can preserve the visible scan while adding text. A workflow that recreates page images or runs cleanup may alter image encoding, resolution or details. Compare the result with the unmodified source.\n\n### Can I make just one page searchable?\n\nUse page-range controls in an OCR application that provides them. If your workflow uses extraction and merging, check whether that changes links, bookmarks or interactive features. For a simple reference copy, extract the single page, recognize it, and verify the output before deciding how to assemble the result.\n\n### Is OCR the same as typing or rebuilding an editable document?\n\nOCR estimates text from an image. It can make that text searchable, but it may misread characters or order. If you need an editable document, review the extracted text and reconstruct headings, tables and formatting using the source as a reference. Keep the original scan so you can resolve uncertain readings."
  },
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
    updatedAt: "2027-01-02",
    content: `A portal with a maximum of 100 KB or 200 KB may reject a readable document. The right compression method depends on whether the file contains selectable text or photographed pages.

## Confirm the actual limit

Read the individual upload field's instructions. Some portals count 100 KB as 100,000 bytes; some software uses 102,400 bytes. For 200 KB those figures are 200,000 and 204,800. Leave a margin below the stricter limit if possible. Follow file type, page count and dimension requirements too.

## Preserve searchable text first

Open Compress PDF with a [100,000-byte target](/compress-pdf?maxSize=100000bytes) or a [200,000-byte target](/compress-pdf?maxSize=200000bytes). Select your PDF to load the chosen target. If the upload instructions specify a different limit, adjust the target before compressing. Keep the image-only option off when the text needs to stay searchable. Compare the actual output size with the limit and inspect the text. Structural optimization may leave some files over the limit.

## If the file contains photos or scans

Try stronger image compression only if the output remains readable. Inspect the smallest numbers, stamps, signatures and QR codes if present. Return to the original and use a less aggressive setting when necessary. For a resume, simplify decorative images in the source document and export selectable text rather than rasterizing it.

## Worked example with two photos

I combined the two [practice photos](/blog/how-to-convert-jpg-images-to-pdf#try-it-with-two-practice-photos) on A4 in LazyPDF. The original PDF was **196,972 bytes** and already fit a 200,000-byte cap. For a stricter cap, I applied a **100,000-byte target** with image-only output enabled. The result was **33,652 bytes**, with both A4 pages intact. I checked the application reference and expense total in the exported copy. This result is from one Chromium run on January 2, 2027. Try the [same JPG workflow with the 100 KB target selected](/jpg-to-pdf?maxSize=100000bytes).

## Worked size calculations

| Hypothetical original | Target | Reduction needed |
| --- | --- | --- |
| 400 KB | 100 KB | 75% |
| 500 KB | 200 KB | 60% |
| 120 KB | 100 KB | 16.7% |

These are arithmetic examples, not tool benchmark results. Calculate your reduction using actual bytes. Use [Extract PDF Pages](/extract-pdf-pages) only if the portal permits a shorter submission; never discard mandatory evidence to meet a size limit.

## Final submission check

Reopen the export independently, confirm every required page, inspect actual file size and verify details against the original. Keep both a high-quality master and the upload copy. Rewriting signed documents may invalidate digital signatures. Read the [compression quality guide](/blog/compress-pdf-without-losing-quality) and [resume upload guide](/blog/compress-pdf-for-job-application-email) for related workflows.

For a larger upload cap, the [1 MB compression guide](/blog/make-pdf-smaller-than-1mb) explains the difference between the 1 MB button and a strict 1,000,000-byte limit.`
  },
  {
    slug: "lazypdf-labs-practice-files",
    title: "LazyPDF Labs: Free PDF Practice Files and Verification Guides",
    excerpt: "Download sample PDFs and photos to practice rotating pages, flattening forms, extracting tables and preparing a small PDF for an upload.",
    category: "tutorials",
    tags: ["lazypdf labs","sample pdf","pdf testing","practice files"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-12-16",
    updatedAt: "2026-12-30",
    content: `Practice with documents that have known expected outputs. These sample files contain no real personal records and can be used with LazyPDF or other PDF applications.

## Download the practice files

| File | Contents | Expected checks |
| --- | --- | --- |
| [Mixed orientation](/samples/mixed-orientation.pdf) | Three pages, page 2 sideways | Upright pages in order 1, 2, 3 |
| [Editable application](/samples/practice-form.pdf) | One text field and static reference | Visible answer, field non-interactive after flattening |
| [Expense table](/samples/expense-table.pdf) | Two transactions and a total | Negative sign, decimals and total 100.50 |

The files are intentionally small and simple. They are not representative of complex scans, encrypted files or unusual fonts.

## Rotation exercise

Correct page 2 with [Rotate PDF](/rotate-pdf) and save a new copy. Reopen it in another reader and verify the TOP markers, page count and sequence. See our [rotation guide](/blog/how-to-rotate-pdf-pages-permanently).

## Flattening exercise

Change the field in the practice application using a compatible PDF viewer and save a working copy. Use [Flatten PDF](/flatten-pdf) in form-field mode. Verify the visible answer, check that the field is no longer interactive and search for DEMO-2026-001. See the [flattening guide](/blog/how-to-flatten-a-pdf).

## Table extraction exercise

Open the expense table with [PDF to Excel](/pdf-to-excel). Verify 120.50 and -20.00, then sum them to obtain 100.50. Check cell types and avoid counting the displayed total as a transaction. See the [table extraction guide](/blog/how-to-convert-pdf-to-excel-extract-tables).

## Photo upload exercise

Use the [practice application JPG](/samples/practice-application-photo.jpg) and [practice expense JPG](/samples/practice-expense-photo.jpg) to make a two-page PDF and check it against a 100,000-byte example limit. The sample images are rendered from the practice PDFs above. Follow the [photo-to-PDF walkthrough](/blog/how-to-convert-jpg-images-to-pdf#try-it-with-two-practice-photos).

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

Download the [three-page practice file](/samples/mixed-orientation.pdf) and [one-page expense table](/samples/expense-table.pdf). Correct the sideways page with [Rotate PDF](/rotate-pdf) and merge the corrected file with the expense table. The expected output has four pages: identifiers 1, 2, 3 followed by the expense table. Reopen the output and verify order, page count and orientation. Keep signed originals untouched.`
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
    title: "How to Combine Multiple JPG Photos into One PDF",
    excerpt: "Combine photos into one PDF, then check the file size and readability before an upload. Follow the walkthrough with two sample JPGs.",
    category: "tutorials",
    tags: ["jpg to pdf", "convert images", "images to pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-01",
    updatedAt: "2027-01-02",
    content: `A single PDF is easier to submit than a collection of image attachments. The order and quality of your photos matter more than the conversion itself.

If your form gives an exact cap, open JPG to PDF with the [100 KB upload limit selected](/jpg-to-pdf?maxSize=100000bytes) or the [200 KB upload limit selected](/jpg-to-pdf?maxSize=200000bytes). The file preview tells you whether the PDF fits. If it needs compression, the same target and PDF carry over to Compress PDF.

## Prepare your images

Photograph each page in good light, without shadows or cropped corners. Rotate sideways photos before conversion, and give them names that indicate the intended order, such as receipt-01.jpg and receipt-02.jpg. Use the original images rather than compressed messaging-app copies when small text must remain readable.

## Convert the images

1. Open the [JPG to PDF converter](/jpg-to-pdf) and select your JPG or JPEG files.
2. Use the up and down arrows beside each filename to set the reading order. The first image in the list becomes page 1.
3. Select **Original image size** for pages that follow the photos' proportions. For printing, choose **A4** or **US Letter** to match your paper and add a margin if needed.
4. Select **Create PDF** and review the preview. Check that the photos face the right way and the file has one page per image before downloading.

For PNG source images, use [PNG to PDF](/png-to-pdf). The conversion runs locally in your browser.

## Example: expense reimbursement

For a three-receipt claim, put the oldest receipt first if the form requires chronological order. After converting, check that the PDF has three pages and that the merchant name, date, amount and currency can be read. If a company requires a cover sheet, create it separately and combine it using [Merge PDF](/merge-pdf).

## Reduce the size only when necessary

If the result is too large, choose the upload size limit in the preview and select **Open in Compress PDF**. The generated PDF carries over in the same tab. For a strict 1 MB cap, see the [under 1 MB upload guide](/blog/make-pdf-smaller-than-1mb). Strong image compression can blur fine print. To add searchable text to a photo-based PDF, use [OCR PDF](/ocr-pdf) and check the recognition results.

## Try it with two practice photos

1. Save the [practice application JPG](/samples/practice-application-photo.jpg) and [practice expense JPG](/samples/practice-expense-photo.jpg). Both contain fictional information.
2. Open [JPG to PDF with the 100 KB limit](/jpg-to-pdf?maxSize=100000bytes). Add both images, put the application first, choose **A4**, and select **Create PDF**.
3. The result shows the selected **100 KB (100,000 bytes)** limit. If the file exceeds it, select **Open in Compress PDF** to continue with the same PDF and limit.
4. Enable **Allow image-only output for additional savings** and select **Compress PDF**. Check the exact output size before downloading.
5. Confirm that the output still has two pages in order. Zoom in and read the application reference **DEMO-2026-001** and the expense total **100.50**. If the result misses the size limit or is hard to read, keep the original and retry with a target allowed by your upload form.

In a January 2, 2027 Chromium test, the two-photo PDF went from **196,972 bytes** to **33,652 bytes** under the 100,000-byte cap. Both pages retained their A4 dimensions and the example reference and total were readable. The uncompressed PDF already fit a 200,000-byte cap. Use the file-size and readability requirements for your own submission. See [LazyPDF Labs](/blog/lazypdf-labs-practice-files) for the original PDFs.`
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

A searchable PDF is not necessarily a fully accessible, correctly tagged PDF. OCR can change or omit interactive features, and its output should not be treated as verified transcription.

For Devanagari scans, the [Marathi OCR guide](/blog/ocr-marathi-scanned-pdf) shows how to check words, numerals, and mixed Marathi-English text. For the full file workflow, see [how to make a scanned PDF searchable](/blog/make-existing-scan-searchable).`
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

Download our [three-page practice PDF](/samples/mixed-orientation.pdf). Use [Rotate PDF](/rotate-pdf) to correct the sideways second page. From the corrected PDF, use [Split PDF](/split-pdf) to save pages 1–2 and page 3 as separate files. Combine them in that order using [Merge PDF](/merge-pdf). Reopen the export and look for printed identifiers 1, 2 and 3.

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
    title: "How to Rotate PDF Pages Permanently and Save the File",
    excerpt: "Fix sideways or upside-down PDF scans by saving a permanent page rotation. Learn the difference between rotating the view and saving a corrected PDF.",
    category: "tutorials",
    tags: ["rotate pdf", "fix scans", "formatting"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-08-15",
    updatedAt: "2026-12-24",
    content: `If a PDF opens sideways, rotating the view in a reader may only change how it appears on your screen. To share a corrected document, save the page rotation in a new PDF.

## How to rotate a PDF online

1. Open [Rotate PDF](/rotate-pdf) and select the original PDF.
2. Choose 90 degrees for a quarter-turn, 180 degrees for an upside-down page or 270 degrees for the opposite quarter-turn.
3. Preview the result and save the rotated PDF.
4. Reopen the downloaded file to make sure pages display in the expected orientation.

## Will rotation affect quality?

Page rotation normally changes the PDF page orientation without converting the content into screenshots. Check that text remains selectable and the page size looks correct. Rewriting a PDF can invalidate digital signatures, so keep signed originals.

## What if only one page is sideways?

Open [Rotate PDF](/rotate-pdf) and use the clockwise or counterclockwise arrow on that page’s thumbnail. The thumbnail arrow changes only that page. To fix a group, clear **All pages**, select the affected thumbnails, then use a rotation button in the toolbar. Choose **Apply Rotation** and download the new file.

## Rotation versus scanning again

A 90-degree rotation fixes a sideways scan. It does not straighten a skewed scan or recover missing content. For a scan that needs searchable text, use [OCR PDF](/ocr-pdf) after correcting its orientation.

## Practice: fix just one sideways page

Download the [three-page practice PDF](/samples/mixed-orientation.pdf). Page 2 has a deliberate clockwise quarter-turn. Open [Rotate PDF](/rotate-pdf) and choose the counterclockwise arrow on page 2. Select **Apply Rotation**, download the PDF, and reopen it in another viewer. Check that all three TOP labels are upright, pages 1–3 are in order, and the text is still selectable.

If the back sides of a double-sided scan are upside down, follow the guide to [rotating every other PDF page](/blog/rotate-alternate-pdf-pages). It explains how covers and skipped blank sides change which thumbnails to select.`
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

Download the [three-page practice file](/samples/mixed-orientation.pdf), correct page 2 using [Rotate PDF](/rotate-pdf), then add numbers. The printed identifiers should still be readable. For a three-page file starting at 1, the expected sequence is 1, 2, 3. Inspect the actual output; this is a practice exercise, not a reported benchmark.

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

Download the [synthetic practice application](/samples/practice-form.pdf). It contains one standard text field with default value Sample Student and a separate static reference DEMO-2026-001. In a form-capable viewer change the value to Practice Applicant and save a copy. Apply form-field flattening, reopen the output and try editing the field. The expected result is a visible answer that is no longer interactive, with the static reference searchable. Image-based flattening will not retain the original searchable layer. No live conversion measurement is claimed here.

If the answers vanish when you click away from the fields, check whether the [saved form still contains your answers](/blog/pdf-form-fields-disappear) before flattening it.`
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

Use the [three-page practice PDF](/samples/mixed-orientation.pdf). Its TOP and BOTTOM markers make an overly aggressive crop easy to notice. Correct the sideways second page with [Rotate PDF](/rotate-pdf) before experimenting. Compare both versions at the same zoom. If a marker disappears, return to the original and reduce the crop.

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

Practice with the [three-page sample](/samples/mixed-orientation.pdf): fix page 2 using [Rotate PDF](/rotate-pdf), then create a two-page excerpt using [Extract PDF Pages](/extract-pdf-pages). The sample contains no student records.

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

Inserting pages is one of those small tasks that feels like it should be simple — and with the right tool, it is. You never need special software, and because everything happens locally in your browser, your documents are never uploaded anywhere in the process.

To remove an old page and keep the same total page count, use the [guide to replacing a PDF page](/blog/replace-one-page-in-pdf).`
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

Understanding which category your document falls into helps you choose the right process — and avoid either over-engineering a simple approval or under-securing a document that genuinely needs stronger guarantees.

If you already have a certificate-signed file, see [how to validate a PDF signature after editing](/blog/pdf-signature-invalid-after-editing) and compare the saved revision.`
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

**Can I add page numbers to the exported PDF?** Yes, use [Add Page Numbers](/add-page-numbers-to-pdf) and inspect the placement before downloading.

If the PDF must include speaker notes, use the [PowerPoint Notes Pages workflow](/blog/powerpoint-notes-to-pdf) and check the final lines in print preview.`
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

A little preparation before sending a file to print avoids the frustrating and costly experience of a finished print job that doesn't match what you expected on screen.

If the printer or portal expects the file itself to have A4 dimensions, see [how to resize a PDF to A4](/blog/resize-pdf-to-a4).`
  },
  {
    slug: "common-pdf-error-messages-explained",
    title: "How to Fix PDF Errors When a File Won’t Open or Upload",
    excerpt: "Troubleshoot a damaged PDF, insufficient image data, missing fonts or an upload rejection. Check the file before deciding whether repair will help.",
    category: "pdf-tips",
    tags: ["pdf errors", "troubleshooting", "corrupted pdf"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-19",
    updatedAt: "2026-12-24",
    content: `Make a copy before changing anything. Check the file size first. A zero-byte download contains no document to repair, so download it again or ask the sender to resend it.

## Which check should you try first?

- **It opens on your laptop but the portal rejects it.** Check the portal’s file size, version and password rules. If the error mentions PDF 1.4, 1.7 or 2.0, [check which PDF version the file declares](/blog/pdf-version-differences-explained). If it gives a size limit, [set that target in Compress PDF](/compress-pdf) and compare the downloaded file’s size with the limit.
- **It opens in one viewer but fails in another.** Try a current desktop reader and check the first and last pages. If a form opens but its answers look blank, [check whether the saved form still contains the answers](/blog/pdf-form-fields-disappear) before converting it.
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
    title: "How to Check a PDF Version (1.4, 1.7 or 2.0)",
    excerpt: "Check if your file is PDF 1.4, 1.7 or 2.0 in your browser. Find the version without uploading the PDF and troubleshoot compatibility errors.",
    category: "pdf-tips",
    tags: ["pdf versions", "pdf format", "technical"],
    authorSlug: "lazy-pdf-team",
    publishedAt: "2026-09-21",
    updatedAt: "2026-12-22",
    content: `Open the PDF version checker, choose your file and look for **PDF version** above the metadata fields. You can read it without uploading the document or saving a new copy. Check the version and file size separately when a portal specifies both.

## Check the version without changing the file

1. Open the [PDF version checker](/edit-pdf-metadata) and choose your PDF. The check runs on your device.
2. Read **PDF version** above the title and author fields. You can close the tool now. Saving a copy may rewrite the file.
3. If two numbers appear, the first comes from the file header and the other from the document catalog. For example, a PDF that began as 1.4 can declare 1.7 in its catalog after an update. The checker reports the higher declaration.

To see where the result appears, download the [sample expense table PDF](/samples/expense-table.pdf) and open it in the checker. It reports **PDF 1.4**. Then open the file you need to submit and compare its version with the portal's instructions.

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

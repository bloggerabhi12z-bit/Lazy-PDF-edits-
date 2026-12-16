// Each workflow describes real inputs, controls, a result check and a limitation.
type Workflow = [input: string, action: string, check: string, question: string, answer: string];

const specificSteps: Record<string, [string, string, string]> = {
  edit: [
    "Choose a PDF and open the page that needs a change.",
    "Pick Text, Image or a drawing tool. Place the object and drag its handles to adjust it. Use Save changes to export.",
    "Reopen the saved PDF and check the position of each addition, especially on rotated pages.",
  ],
  "powerpoint-to-pdf": [
    "Select a PPTX file up to 4 MB. Remove private slides from a separate copy if necessary.",
    "Start the conversion to send that copy to the Office conversion service. Leave the tab open while the service starts.",
    "Compare fonts, chart labels and slide counts. Moving elements become static in the PDF.",
  ],
  "html-to-pdf": [
    "Choose a local HTML document and inspect the preview for missing pictures or styles.",
    "Use the print option and select Save as PDF for selectable text, or use image output for a visual copy.",
    "Check where pages break, especially around tables. Interactive scripts are disabled in the preview.",
  ],
  "epub-to-pdf": [
    "Choose a readable EPUB without digital rights restrictions.",
    "Review chapter order and embedded images, then print to PDF or save the image-based version.",
    "Compare headings with the original book. Text that reflows on an e-reader may break across PDF pages.",
  ],
  "pdf-to-excel": [
    "Use a PDF with selectable text and columns that line up. Run OCR first for scanned tables.",
    "Check the inferred grid and export an Excel workbook.",
    "Compare totals, decimal points and leading zeros against the source on each worksheet.",
  ],
  "extract-images": [
    "Choose a PDF containing embedded photos or scanned pictures.",
    "Extract the images and save the ZIP archive.",
    "Open the archive and check pixel dimensions. A diagram made of drawing commands may have no image file to extract.",
  ],
  ocr: [
    "Rotate sideways scans upright before selecting the PDF.",
    "Choose the printed language, then select searchable PDF or plain text and run OCR.",
    "Search for a distinctive word on each page and manually check names, amounts and dates.",
  ],
};

export const workflows: Record<string, Workflow> = {
  "extract-pages": [
    "Open the complete PDF and locate the pages by their thumbnails.",
    "Select only the pages to keep. Use Extract selected to build a separate document.",
    "If you picked pages 2 and 5, the new PDF should contain two pages. Check their order.",
    "Why do the page numbers look different?",
    "A cover or contents page can shift the numbering. Count from the first thumbnail, including covers.",
  ],
  "delete-pages": [
    "Open a copy and find the unwanted pages.",
    "Select the pages to discard and apply your changes. Leave at least one page unselected.",
    "After removing page 3, check that pages 2 and 4 now sit together.",
    "How do I keep just two pages from a long PDF?",
    "Use Extract Pages and select those two pages. It reduces the risk of deleting the wrong ones.",
  ],
  "rearrange-pages": [
    "Open the complete PDF, including its cover and any appendices.",
    "Move the thumbnails into reading order and apply the new sequence.",
    "Read the last line of one page and the first line of the next to catch misplaced scans.",
    "Will printed page numbers change?",
    "Numbers already drawn on a page move with that page. Update the source if its numbering or contents list must also change.",
  ],
  "duplicate-pages": [
    "Locate the template or worksheet in your PDF and count from page 1.",
    "Enter its page number and the number of extra copies to insert.",
    "Two extra copies of page 3 should give you the same worksheet on pages 3, 4 and 5.",
    "Can I make independent copies of a fillable form?",
    "Duplicating a page can affect interactive fields. Use a blank static worksheet when you need to write different answers on each copy.",
  ],
  crop: [
    "Check the narrowest margin across the document before choosing a crop.",
    "Set one margin for all four edges. Start small if there are footnotes or page numbers.",
    "Check the first, last and smallest pages for clipped text before printing.",
    "Does cropping erase the hidden area?",
    "Cropping changes the viewing boundary. Content outside the new boundary can remain in the file. Never rely on it to remove private details.",
  ],
  "remove-blank-pages": [
    "Use a scan with empty backs or blank separator sheets.",
    "Run the blank page check. It looks at visible marks as well as text.",
    "Compare page counts and check lightly written pages, stamps and intentional spacers.",
    "Why did a blank page stay in the PDF?",
    "Scanner shadows, specks and faint text can count as content. Remove a confirmed blank page manually with Delete Pages.",
  ],
  watermark: [
    "Open the PDF and decide which short label should appear on every page.",
    "Enter a label such as DRAFT. Adjust opacity so that the diagonal mark stays readable over images.",
    "Inspect both the darkest photo and the lightest page. Check tables and small print.",
    "Can a watermark stop copying?",
    "A visible mark identifies a copy. Anyone who can open the file may still capture or modify its contents.",
  ],
  "remove-watermark": [
    "Use a document you own or have permission to change. Check that the mark is in the same position on each page.",
    "Choose the area and background colour for the cover rectangle.",
    "Review each page for covered text. If marks move between pages, edit the original source.",
    "Does the tool delete the underlying mark?",
    "It places an opaque rectangle over an area. Underlying content can remain recoverable. Do not use this to conceal personal data.",
  ],
  "page-numbers": [
    "Arrange and merge the pages into their final order first.",
    "Choose a position. Enter Page {n} of {total} to include the current page and document length.",
    "In a five-page document, the last page should read Page 5 of 5. Check the footer for overlap.",
    "Can I leave the cover unnumbered?",
    "Every input page receives a number. Separate the cover, number the remaining pages and merge the cover back at the front.",
  ],
  "header-footer": [
    "Look for space above and below the content, including on landscape pages.",
    "Enter the repeated text, such as a report title at the top or a revision date at the bottom.",
    "Review a dense page for overlap with existing headings, footnotes or page numbers.",
    "Can I add a different number on each page?",
    "Use Add Page Numbers for a changing page count. Header and footer text repeats across the document.",
  ],
  metadata: [
    "Select a PDF to see its declared version, page count and document properties.",
    "To check the version, read the summary without saving. To update the title, author, subject or keywords, edit the fields below it.",
    "Save metadata only when making changes. Reopen the downloaded copy to confirm the new properties.",
    "Can I change a PDF from 2.0 to 1.7 here?",
    "Editing document properties does not convert the file to a chosen PDF standard. Export from the source application with the compatibility setting you need.",
  ],
  "remove-metadata": [
    "Open a copy of the PDF before distributing it.",
    "Clear the common title, author, subject, keyword, creator and producer entries.",
    "Reopen Document Properties and review the title bar and author details.",
    "Does this make a document anonymous?",
    "Names can remain in comments, attachments, separate XMP metadata, file names and page content. Review these separately.",
  ],
  redact: [
    "Identify the page and the exact region containing the information to remove.",
    "Set the page and rectangle. LazyPDF redraws that page as an image with a black box over the chosen area.",
    "Inspect the saved copy at high zoom and search for the original words. Check other pages, attachments and metadata separately.",
    "What happens to the other pages?",
    "Only the chosen page is rendered as an image. Other pages are copied, so repeated details elsewhere need separate attention.",
  ],
  compare: [
    "Select the original and revised PDFs in that order. Both need selectable text.",
    "Compare the extracted text and review the report of differences.",
    "Check changed amounts, dates and names against the corresponding pages in both originals.",
    "Can the report detect changes to pictures or fonts?",
    "The comparison uses extracted text. Review graphics, signatures, spacing and other visual changes side by side.",
  ],
  protect: [
    "Select the PDF that needs an opening password.",
    "Set a unique password and save the encrypted file. Keep the password somewhere you can retrieve it.",
    "Close the preview and open the download in a separate reader to confirm it asks for the password.",
    "How should I share the password?",
    "Send it to the intended recipient through a separate channel. Keep a protected backup of your original in case you forget the password.",
  ],
  unlock: [
    "Choose a password-protected PDF you have permission to open and change.",
    "Enter the current opening password, unlock the document and save the new copy.",
    "Close the original and open the download in a fresh viewer. Check that the password prompt is gone.",
    "Can I unlock a file if I forgot the password?",
    "You need the existing password. Ask the document owner for access or obtain an unencrypted copy from the source.",
  ],
  sign: [
    "Open the final document and locate the signature line.",
    "Add a visual signature and place it inside the space provided before saving.",
    "Check that the signature appears on the intended page without covering a date or label.",
    "Does this create a certificate-based digital signature?",
    "It adds a visible mark. If the recipient requires identity verification or a signing certificate, use their specified signing process.",
  ],
  "fill-forms": [
    "Open a PDF with interactive fields. Copy each field name exactly as it appears in the list.",
    'Enter a JSON object. For example, a text field called City and a checkbox called Agree can use {"City":"Pune","Agree":true}.',
    "Open the filled copy and check each answer and tick. Keep an editable copy before flattening.",
    "Why are no fields listed?",
    "A scan may show lines and boxes without interactive fields. Use Edit PDF to position text over a static page.",
  ],
  "png-to-pdf": [
    "Choose one or more PNG files, such as screenshots or diagrams.",
    "Arrange them in reading order and choose the paper size and margins before conversion.",
    "Inspect fine labels and check the edges of transparent images against the page background.",
    "Can I search text inside the PNG?",
    "The PDF contains images. Run OCR on the finished PDF if you also need a searchable text layer.",
  ],
  "scan-to-pdf": [
    "Photograph each page in even light, keeping all four corners in view. Choose JPG, PNG or WebP images.",
    "Put the photos in order and choose a consistent paper size for printing.",
    "Zoom in on small numbers and signatures. Retake blurry pages before sending.",
    "How do I turn a photo scan into searchable text?",
    "Save the photo PDF first. Run OCR PDF on that copy and select the language printed on the pages.",
  ],
  "markdown-to-pdf": [
    "Paste Markdown into the editor or choose an MD, Markdown or TXT file.",
    "Replace the sample text and generate the text PDF.",
    "Check list order, line breaks and any characters outside the Latin alphabet.",
    "Will my theme and embedded images appear?",
    "The converter extracts text from rendered Markdown. Use a styled HTML export if you need images, syntax colours or a particular theme.",
  ],
  "pdf-to-powerpoint": [
    "Choose a PDF whose pages should become individual slides.",
    "Create the presentation. Each page is rendered as a picture and fitted to the slide.",
    "Open the PPTX in presentation mode. Check portrait pages for readable text and expected margins.",
    "Can I edit each word or chart in PowerPoint?",
    "The page image can be moved or resized. To change the original text or chart data, use the source presentation.",
  ],
  "pdf-to-html": [
    "Check whether you can select a line of text in your source PDF.",
    "Export the extracted text to an HTML document and open the download in a browser.",
    "Compare paragraphs and columns with the original before using the HTML on a website.",
    "Why are images and page layouts missing?",
    "This export produces basic HTML from text. It does not reconstruct the source design, images or interactive forms.",
  ],
  "pdf-to-epub": [
    "Choose a text-based PDF. A single column usually gives the clearest reading order.",
    "Generate the EPUB from the extracted page text and open it in your ebook reader.",
    "Increase the font size and check that paragraphs follow one another in the right order.",
    "Why does the ebook contain repeated headings?",
    "Headers, footers and page numbers can appear in extracted text. For a polished ebook, edit the source text before publishing.",
  ],
  "extract-text": [
    "Select a PDF with text you can highlight in a viewer.",
    "Extract the text and save the TXT file.",
    "Compare names and numbers with the original. Multi-column pages can produce unexpected reading order.",
    "Why is the text file empty?",
    "If the page is a scan, use OCR PDF to recognize the writing first. Text extraction only reads an existing text layer.",
  ],
  "ocr-images": [
    "Choose clear, upright images containing printed English text.",
    "Run character recognition. The language data may take a little time to download on the first run.",
    "Review the text file for common mistakes such as 0 in place of O. File names can appear in the output.",
    "Can I recognize an Indian language?",
    "Combine the photos into a PDF first, then use OCR PDF to choose a supported language.",
  ],
  "pdf-to-long-image": [
    "Use a short, multi-page document that you want to share as one scrolling image.",
    "Create the tall PNG. Pages are placed one below another in document order.",
    "Open the image at normal width on a phone and check the smallest text.",
    "Why does a long file look blurry?",
    "The tool reduces the scale to stay within browser image limits. Split a long document into shorter groups or convert pages individually.",
  ],
};

export function stepsFor(slug: string) {
  const steps = workflows[slug] ?? specificSteps[slug];
  if (!steps) return [];
  return [
    { name: "Get started", text: steps[0] },
    { name: "Apply your changes", text: steps[1] },
    { name: "Check the result", text: steps[2] },
  ];
}

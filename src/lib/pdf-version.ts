import { PDFName, type PDFDocument } from "pdf-lib";

// A later version in the document catalog can supersede the file header.
// Report the declarations only. This is not a PDF/A or feature validator.
export function readPdfVersion(doc: PDFDocument) {
  const header = /^%PDF-(\d+\.\d+)/.exec(doc.context.header.toString())?.[1];
  const value = doc.catalog.lookup(PDFName.of("Version"));
  const catalog = value instanceof PDFName ? value.decodeText() : undefined;
  const valid = catalog && /^\d+\.\d+$/.test(catalog) ? catalog : undefined;
  const version = valid && (!header || Number(valid) > Number(header)) ? valid : header;
  return { version: version ?? "Unknown", header, catalog: valid };
}

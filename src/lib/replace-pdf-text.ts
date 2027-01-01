import { init, type WrappedPdfiumModule } from "@embedpdf/pdfium";
import wasmUrl from "@embedpdf/pdfium/pdfium.wasm?url";

const standardFont = /^(Helvetica|Times|Courier)(-(Bold|Italic|Oblique|Roman|BoldItalic|BoldOblique))?$/;
const printableText = /^[\x20-\x7e]+$/;
const TEXT_OBJECT = 1;

let engine: Promise<WrappedPdfiumModule> | undefined;
function getEngine() {
  return engine ??= init({ locateFile: () => wasmUrl }).then(module => {
    module.PDFiumExt_Init();
    return module;
  }).catch(error => {
    engine = undefined;
    throw error;
  });
}

async function withDocument<T>(file: File, run: (pdf: WrappedPdfiumModule, doc: number) => T): Promise<T> {
  const [pdf, source] = await Promise.all([getEngine(), file.arrayBuffer()]);
  const memory = pdf.pdfium;
  const bytes = new Uint8Array(source);
  const input = memory.wasmExports.malloc(bytes.length);
  if (!input) throw new Error("There was not enough memory to open this PDF.");
  try {
    memory.HEAPU8.set(bytes, input);
    const doc = pdf.FPDF_LoadMemDocument(input, bytes.length, "");
    if (!doc) throw new Error("Could not open this PDF. Use a readable PDF without password protection.");
    try {
      if (pdf.EPDF_IsEncrypted(doc) || pdf.FPDF_GetSignatureCount(doc) > 0) {
        throw new Error("Text replacement requires a PDF without encryption or digital signatures.");
      }
      return run(pdf, doc);
    } finally {
      pdf.FPDF_CloseDocument(doc);
    }
  } finally {
    memory.wasmExports.free(input);
  }
}

function withPage<T>(pdf: WrappedPdfiumModule, doc: number, index: number, run: (page: number) => T): T {
  const page = pdf.FPDF_LoadPage(doc, index);
  if (!page) throw new Error("Could not open that page.");
  try {
    return run(page);
  } finally {
    pdf.FPDF_ClosePage(page);
  }
}

function textRuns(pdf: WrappedPdfiumModule, page: number) {
  const memory = pdf.pdfium;
  const textPage = pdf.FPDFText_LoadPage(page);
  const bufferSize = 2048;
  const buffer = memory.wasmExports.malloc(bufferSize);
  const runs: { index: number; text: string }[] = [];
  try {
    if (!textPage || !buffer) throw new Error("Could not read the text on this page.");
    for (let index = 0, count = pdf.FPDFPage_CountObjects(page); index < count; index += 1) {
      const object = pdf.FPDFPage_GetObject(page, index);
      if (pdf.FPDFPageObj_GetType(object) !== TEXT_OBJECT || pdf.FPDFTextObj_GetTextRenderMode(object) !== 0) continue;
      const font = pdf.FPDFTextObj_GetFont(object);
      if (!font || pdf.FPDFFont_GetIsEmbedded(font) !== 0) continue;
      const nameLength = pdf.FPDFFont_GetBaseFontName(font, buffer, bufferSize);
      if (!nameLength || nameLength > bufferSize || !standardFont.test(memory.UTF8ToString(buffer))) continue;
      const size = pdf.FPDFTextObj_GetText(object, textPage, buffer, bufferSize);
      if (!size || size > bufferSize) continue;
      const text = memory.UTF16ToString(buffer);
      if (text.trim() && printableText.test(text)) runs.push({ index, text });
    }
  } finally {
    if (textPage) pdf.FPDFText_ClosePage(textPage);
    if (buffer) memory.wasmExports.free(buffer);
  }
  return runs;
}

export function getReplaceableText(file: File, pageIndex: number) {
  return withDocument(file, (pdf, doc) => ({
    pageCount: pdf.FPDF_GetPageCount(doc),
    runs: withPage(pdf, doc, pageIndex, page => textRuns(pdf, page)),
  }));
}

function getTextBounds(pdf: WrappedPdfiumModule, object: number, buffer: number) {
  if (!pdf.FPDFPageObj_GetBounds(object, buffer, buffer + 4, buffer + 8, buffer + 12)) {
    throw new Error("Could not measure this text.");
  }
  return [0, 4, 8, 12].map(offset => pdf.pdfium.getValue(buffer + offset, "float"));
}

export async function replacePdfText(file: File, pageIndex: number, target: { index: number; text: string }, replacement: string) {
  if (!replacement.trim() || !printableText.test(replacement) || replacement.length > 500) {
    throw new Error("Use up to 500 letters, numbers, spaces, or basic punctuation on one line.");
  }

  const output = await withDocument(file, (pdf, doc) => {
    const memory = pdf.pdfium;
    withPage(pdf, doc, pageIndex, page => {
      if (!textRuns(pdf, page).some(run => run.index === target.index && run.text === target.text)) {
        throw new Error("That text changed or is unavailable. Select the text again.");
      }

      const object = pdf.FPDFPage_GetObject(page, target.index);
      const bufferSize = (replacement.length + 1) * 2;
      const buffer = memory.wasmExports.malloc(Math.max(bufferSize, 16));
      if (!buffer) throw new Error("There was not enough memory to replace this text.");
      try {
        const [left, bottom, right, top] = getTextBounds(pdf, object, buffer);
        memory.stringToUTF16(replacement, buffer, bufferSize);
        if (!pdf.FPDFText_SetText(object, buffer)) throw new Error("Could not replace this text.");
        const [newLeft, newBottom, newRight, newTop] = getTextBounds(pdf, object, buffer);
        if (newLeft < left - 2 || newRight > right + 2 || newBottom < bottom - 4 || newTop > top + 4) {
          throw new Error("The replacement does not fit in the original space. Try shorter text.");
        }
      } finally {
        memory.wasmExports.free(buffer);
      }

      if (!pdf.FPDFPage_GenerateContent(page)) throw new Error("Could not save the change to this page.");
      if (!textRuns(pdf, page).some(run => run.index === target.index && run.text === replacement)) {
        throw new Error("The replacement did not pass the PDF text check. Your original is intact.");
      }
    });

    const writer = pdf.PDFiumExt_OpenFileWriter();
    if (!writer) throw new Error("Could not start the PDF export.");
    try {
      if (!pdf.PDFiumExt_SaveAsCopy(doc, writer)) throw new Error("Could not export the PDF.");
      const size = pdf.PDFiumExt_GetFileWriterSize(writer);
      if (!size) throw new Error("The PDF export was empty.");
      const buffer = memory.wasmExports.malloc(size);
      if (!buffer) throw new Error("There was not enough memory to export the PDF.");
      try {
        if (pdf.PDFiumExt_GetFileWriterData(writer, buffer, size) !== size) throw new Error("The PDF export was incomplete.");
        return new Uint8Array(memory.HEAPU8.subarray(buffer, buffer + size));
      } finally {
        memory.wasmExports.free(buffer);
      }
    } finally {
      pdf.PDFiumExt_CloseFileWriter(writer);
    }
  });

  return new File([output], file.name, { type: "application/pdf" });
}

import workerSrc from "pdfjs-dist/build/pdf.worker.mjs?url";

type PdfDocumentProxy = {
  numPages: number;
  destroy: () => Promise<void>;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
};

type PdfPageProxy = {
  getViewport: (options: { scale: number }) => { width: number; height: number };
  render: (options: { canvas: HTMLCanvasElement; canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void> };
  getTextContent: () => Promise<{ items: Array<{ str?: string; hasEOL?: boolean; transform?: number[]; height?: number; width?: number }> }>;
};

export async function loadPdf(file: File, password?: string): Promise<PdfDocumentProxy> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjs.getDocument({ data, password: password || undefined });
  // PDF.js 6 removed PDFDocumentProxy.destroy(). The loading task owns
  // the worker and is the supported teardown API. Keep our application
  // adapter stable for all existing preview, editor and conversion callers.
  let disposal: Promise<void> | undefined;
  const destroy = () => disposal ??= Promise.resolve()
    .then(() => loadingTask.destroy())
    .catch(() => { /* Best-effort cleanup must not discard a completed export or mask the original load error. */ });
  try {
    const document = await loadingTask.promise;
    return {
      numPages: document.numPages,
      getPage: (pageNumber) => document.getPage(pageNumber) as unknown as Promise<PdfPageProxy>,
      destroy,
    };
  } catch (error) {
    await destroy();
    throw error;
  }
}

export async function renderPdfPageToCanvas(pdf: PdfDocumentProxy, pageNumber: number, scale = 2) {
  const page = await pdf.getPage(pageNumber);
  const size = page.getViewport({ scale: 1 });
  if (!Number.isFinite(size.width) || !Number.isFinite(size.height) || size.width <= 0 || size.height <= 0) throw new Error("Invalid page dimensions.");
  const safeScale = Math.min(scale, 8192 / Math.max(size.width, size.height), Math.sqrt(16_000_000 / (size.width * size.height)));
  const viewport = page.getViewport({ scale: safeScale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available in this browser.");
  try { await page.render({ canvas, canvasContext: context, viewport }).promise; return canvas; }
  catch (error) { canvas.width=0; canvas.height=0; throw error; }
}

export async function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality = 0.92) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not render image."))), mime, quality);
  });
}

export async function extractPdfText(file: File, password?: string) {
  const pdf = await loadPdf(file, password);
  const pages: string[] = [];
  try {
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str ?? "").join(" ").replace(/\s+/g, " ").trim());
  }
  return pages;
  } finally { await pdf.destroy(); }
}

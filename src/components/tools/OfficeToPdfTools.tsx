import { notifyExport, publishResult } from "@/lib/result-store";
import { downloadBlob } from "@/lib/download";
import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useRef, useState } from "react";
import { DropZone } from "@/components/site/DropZone";
import { Button } from "@/components/ui/button";
import { formatBytes } from "@/lib/download";
import { trackToolEvent } from "@/lib/privacy-consent";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

async function timedFetch(url: string, init: RequestInit, ms: number, parent?: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort(parent?.reason);
  if (parent?.aborted) abort();
  else parent?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(new DOMException("Request timed out", "TimeoutError")), ms);
  try {
    const incoming = await fetch(url, { ...init, signal: controller.signal });
    // Health checks have a small response. Keep the timeout active until the
    // body is received, not just until headers arrive.
    const bytes = await incoming.arrayBuffer();
    return new Response(bytes.byteLength ? bytes : null, {
      status: incoming.status, statusText: incoming.statusText, headers: incoming.headers,
    });
  }
  finally { clearTimeout(timer); parent?.removeEventListener("abort", abort); }
}

function useOfficeReadiness(file: File | null, endpoint: string) {
  const [state, setState] = useState<"idle" | "starting" | "waiting" | "ready" | "unavailable">("idle");
  const pending = useRef<Promise<boolean> | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const readyAt = useRef(0);
  const reasonRef = useRef("");
  const start = () => {
    if (pending.current) return pending.current;
    if (readyAt.current && Date.now() - readyAt.current < 60_000) return Promise.resolve(true);
    const controller = new AbortController();
    controllerRef.current = controller;
    setState("starting");
    reasonRef.current = "";
    const probe = (async () => {
      const deadline = Date.now() + 100_000;
      while (!controller.signal.aborted && Date.now() < deadline) {
        try {
          const response = await timedFetch(endpoint, { cache: "no-store" }, Math.min(56_000, Math.max(1, deadline - Date.now())), controller.signal);
          const info = await response.json().catch(() => null);
          if (response.ok && info?.ready === true) return true;
          reasonRef.current = typeof info?.reason === "string" ? info.reason : "HEALTH_HTTP_" + response.status;
          if (!controller.signal.aborted && reasonRef.current === "WORKER_BUSY") setState("waiting");
          if (["CONFIG_MISSING", "CONFIG_INVALID", "HEALTH_ACCESS_DENIED", "HEALTH_NOT_FOUND", "CONVERTER_SECRET_MISSING", "CONVERTER_AUTH_REJECTED"].includes(reasonRef.current)) return false;
        } catch { reasonRef.current = "HEALTH_NETWORK_OR_TIMEOUT"; }
        if (!controller.signal.aborted && Date.now() < deadline) {
          await new Promise(resolve => setTimeout(resolve, reasonRef.current === "WORKER_BUSY" ? 3000 : 1500));
        }
      }
      return false;
    })();
    pending.current = probe;
    void probe.then(ready => {
      if (pending.current === probe) {
        pending.current = null;
        if (!controller.signal.aborted) {
          readyAt.current = ready ? Date.now() : 0;
          setState(ready ? "ready" : "unavailable");
        }
      }
    });
    return probe;
  };
  // The picker can start waking Render before a file is selected. Do not abort
  // the in-flight probe on selection; both stages must share the same request.
  useEffect(() => {
    // One readiness sequence for an actual visible tool visit, not a cron job.
    // Save-data users and hidden tabs still start on file-picker interaction.
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (document.visibilityState === "visible" && !connection?.saveData) void start();
    return () => { controllerRef.current?.abort(); pending.current = null; readyAt.current = 0; };
  }, [endpoint]);
  useEffect(() => {
    if (!file || !file.size || file.size > 4 * 1024 * 1024 || !/\.(docx|xlsx|xls|pptx)$/i.test(file.name)) return;
    void start();
  }, [file, endpoint]);
  return { state, wait: start, warm: () => { void start(); }, failureMessage: () => {
    const reason = reasonRef.current;
    if (["CONFIG_MISSING", "CONFIG_INVALID"].includes(reason)) return "The conversion service is not configured correctly. Your file has not been uploaded. Please contact support. (" + reason + ")";
    if (["CONVERTER_SECRET_MISSING", "CONVERTER_AUTH_REJECTED"].includes(reason)) return "The conversion service authorization failed. Your file has not been uploaded. Please contact support. (" + reason + ")";
    if (["HEALTH_ACCESS_DENIED", "HEALTH_NOT_FOUND"].includes(reason)) return "The conversion service is unavailable. Your file has not been uploaded. Please contact support. (" + reason + ")";
    if (reason === "WORKER_BUSY") return "The conversion service is still busy. Your file has not been uploaded. Please try again shortly.";
    const safeReason = /^[A-Z_0-9]{1,40}$/.test(reason) ? " (" + reason + ")" : "";
    return "The conversion service did not become ready. Your file has not been uploaded. Please try again." + safeReason;
  } };
}

// After a busy response, check capacity without re-uploading the document.
async function waitForOfficeSlot(endpoint: string, delay: number, deadline: number): Promise<boolean> {
  while (Date.now() + delay < deadline) {
    await new Promise(resolve => setTimeout(resolve, delay));
    const remaining = deadline - Date.now();
    if (remaining <= 0) return false;
    try {
      const response = await timedFetch(endpoint, { cache: "no-store" }, Math.min(6000, remaining));
      const info = await response.json().catch(() => null);
      if (response.ok && info?.ready === true) return Date.now() < deadline;
      if (info?.reason !== "WORKER_BUSY") return false;
    } catch { /* The status check can be retried without uploading the document. */ }
  }
  return false;
}

async function submitOfficeConversion(endpoint: string, form: FormData, onRetry?: () => void): Promise<Response> {
  const retryUntil = Date.now() + 50_000;
  for (let attempt = 0; ; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new DOMException("Conversion timed out", "TimeoutError")), 65_000);
    let response: Response;
    try {
      const incoming=await fetch(endpoint,{method:"POST",body:form,signal:controller.signal});
      // Include response-body download in the timeout, including older Safari.
      const bytes=await incoming.arrayBuffer();
      response=new Response(bytes.byteLength?bytes:null,{status:incoming.status,statusText:incoming.statusText,headers:incoming.headers});
    } catch (error) {
      // Normalize older browsers that reject fetch with AbortError instead of
      // propagating the abort reason. Never automatically re-upload on timeout.
      if (controller.signal.aborted) throw new DOMException("Conversion timed out", "TimeoutError");
      throw error;
    } finally {clearTimeout(timer);}
    if (response.status !== 503 || Date.now() >= retryUntil) return response;
    const info = await response.clone().json().catch(() => null);
    // Only retry when the worker explicitly confirms it could not start.
    if (!info?.retryable) return response;
    const retryAfter = Number(response.headers.get("Retry-After")) * 1000;
    const delay = Math.max(0, retryAfter || 0, Math.min(3000 + attempt * 1000, 7000));
    if (Date.now() + delay >= retryUntil) return response;
    onRetry?.();
    if (info.error === "WORKER_BUSY") {
      if (!(await waitForOfficeSlot(endpoint, delay, retryUntil))) return response;
    } else {
      await new Promise(resolve => setTimeout(resolve, delay));
    }
    await response.body?.cancel();
  }
}

async function officeErrorMessage(response: Response): Promise<string> {
  const body = await response.json().catch(() => null);
  const message = typeof body?.message === "string" && body.message.length <= 240 ? body.message : response.status === 413 ? "The document exceeds the conversion size limit." : response.status === 504 ? "Conversion took too long. Please try again." : "The conversion service is temporarily unavailable. Please try again.";
  return typeof body?.requestId === "string" && /^[a-f0-9-]{36}$/i.test(body.requestId) ? message + " Reference: " + body.requestId : message;
}

export function WordToPdfTool() {
  const localized = useToolLanguage("word-to-pdf");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [timing, setTiming] = useState<null | { total: number; readiness: number; request: number; download: number; preview: number; office: number | null }>(null);
  const [result, setResult] = useState<{ url: string; name: string; size: number; pages: number } | null>(null);
  const readiness = useOfficeReadiness(file, "/api/word-to-pdf");
  useEffect(() => () => { if (result) URL.revokeObjectURL(result.url); }, [result]);

  function chooseFile(next: File | null) {
    setFile(next); setResult(null); setFailure("");
  }

  async function run() {
    if (!file || busy) return;
    if (!/\.docx$/i.test(file.name) || !file.size || file.size > 4 * 1024 * 1024) {
      setFailure("Choose a non-empty DOCX file up to 4 MB.");
      return;
    }
    setBusy(true); setFailure(""); setResult(null);
    setTiming(null);
    trackToolEvent("tool_started", "word-to-pdf");
    let completed = false;
    const started = performance.now();
    // Fetch the validation library concurrently with server startup/conversion.
    const pdfLibrary = import("pdf-lib").catch(() => null);
    try {
      if (!(await readiness.wait())) { setFailure(readiness.failureMessage()); return; }
      const readyAt = performance.now();
      const form = new FormData();
      form.append("file", file);
      const response = await submitOfficeConversion("/api/word-to-pdf", form);
      if (!response.ok) {
        setFailure(await officeErrorMessage(response));
        return;
      }
      const receivedAt = performance.now();
      const officeMetric = /(?:^|,\s*)office;dur=(\d+)(?:,|$)/.exec(response.headers.get("Server-Timing") || "");
      const blob = await response.blob();
      const downloadedAt = performance.now();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      if (bytes.length < 5 || new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") throw new Error("Invalid PDF");
      const library = await pdfLibrary;
      const { PDFDocument } = library || await import("pdf-lib");
      const pdf = await PDFDocument.load(bytes, { updateMetadata: false });
      const pages = pdf.getPageCount();
      if (!pages) throw new Error("Empty PDF");
      // Do not reject intentionally blank pages, image-only documents or forms.
      // Do not rewrite the returned PDF: retain its original bytes and layout.
      const finishedAt = performance.now();
      setTiming({ total: finishedAt - started, readiness: readyAt - started, request: receivedAt - readyAt, download: downloadedAt - receivedAt, preview: finishedAt - downloadedAt, office: officeMetric ? Number(officeMetric[1]) : null });
      setResult({ url: URL.createObjectURL(blob), name: (file.name.replace(/\.docx$/i, "").trim() || "document") + ".pdf", size: blob.size, pages });
      completed = true;
      notifyExport("word-to-pdf");
    } catch (error) {
      setFailure(error instanceof Error && error.name === "TimeoutError" ? "Conversion took too long. Please try again." : "We couldn’t create a valid PDF. Try again or choose another document.");
    } finally { trackToolEvent(completed ? "tool_completed" : "tool_failed", "word-to-pdf"); setBusy(false); }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="grid min-w-0 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="min-w-0 bg-background/40 p-5 sm:p-7" onPointerDownCapture={() => { if (!file) readiness.warm(); }} onKeyDownCapture={event => { if (!file && (event.key === "Enter" || event.key === " ")) readiness.warm(); }} onDragEnter={() => { if (!file) readiness.warm(); }}>
            <h2 className="mb-4 text-lg font-semibold">Word document</h2>
            {!file ? <DropZone accept={{ "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] }} multiple={false} maxSize={4 * 1024 * 1024} onFiles={files => chooseFile(files[0] ?? null)} hint="DOCX · Up to 4 MB" /> :
              <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-500/10 text-blue-600"><FileText className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1"><p className="break-all text-sm font-semibold">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatBytes(file.size)}</p></div>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => chooseFile(null)}>Replace</Button>
              </div>}
          </div>
          <aside className="min-w-0 space-y-5 border-t border-border p-5 sm:p-7 lg:border-l lg:border-t-0">
            <div><h2 className="text-lg font-semibold">Conversion settings</h2><p className="mt-1 text-sm text-muted-foreground">Uses the document’s page settings. Fonts and page breaks may differ from Microsoft Word.</p></div>
            <div className="divide-y divide-border rounded-xl border border-border text-sm">
              <div className="flex justify-between gap-3 p-3"><span className="text-muted-foreground">Output format</span><span className="font-medium">PDF</span></div>
              <div className="flex justify-between gap-3 p-3"><span className="text-muted-foreground">Page layout</span><span className="font-medium">Document settings</span></div>
            </div>
            {failure && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4"><p className="text-sm font-semibold">Conversion unsuccessful</p><p className="mt-1 text-sm text-muted-foreground">{failure}</p></div>}
            <p role="status" className="text-sm text-muted-foreground">{readiness.state === "starting" ? "Preparing the conversion service… The first request after inactivity may take about a minute. No document is uploaded until you convert." : readiness.state === "waiting" ? "Waiting for the conversion service to finish another document…" : busy ? "Converting your document…" : result ? "Your PDF is ready to review." : "Preview your PDF before downloading."}</p>
            <Button variant="action" size="xl" className="w-full" disabled={!file || busy} onClick={run}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ? localized.processing ?? "Converting…" : failure ? "Try again" : localized.action ?? "Convert to PDF"}</Button>
          </aside>
        </div>
      </div>
      {result && timing && <details className="rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground"><summary className="cursor-pointer font-medium">Converted in {(timing.total / 1000).toFixed(1)} seconds · View timing</summary><p className="mt-2">Waiting for server: {(timing.readiness / 1000).toFixed(1)}s · Request and conversion: {(timing.request / 1000).toFixed(1)}s · Download: {(timing.download / 1000).toFixed(1)}s · Validation and preview setup: {(timing.preview / 1000).toFixed(1)}s</p>{timing.office !== null && <p className="mt-1">Conversion engine time (included in request): {(timing.office / 1000).toFixed(1)}s</p>}</details>}
      {result && <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0"><h2 className="text-lg font-semibold">Your PDF is ready</h2><p className="mt-1 text-sm text-muted-foreground">{result.pages} {result.pages === 1 ? "page" : "pages"} · {formatBytes(result.size)}</p></div>
          <Button asChild variant="action"><a href={result.url} download={result.name} onClick={() => trackToolEvent("tool_download_clicked", "word-to-pdf")}>{localized.download ?? "Download PDF"}</a></Button>
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">Review tables, page breaks, images and signature appearance before sharing. Conversion does not preserve the validity of an original digital signature.</p>
          <a href={result.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline">Open full-size preview</a>
          <iframe title="Converted Word document PDF preview" src={result.url} className="h-[420px] w-full rounded-xl border border-border sm:h-[640px]" />
        </div>
      </div>}
    </section>
  );
}

export function ExcelToPdfTool() {
  const localized = useToolLanguage("excel-to-pdf");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [waitingForSlot, setWaitingForSlot] = useState(false);
  const [timing, setTiming] = useState<null | { total: number; readiness: number; request: number; validation: number; office: number | null }>(null);
  const readiness = useOfficeReadiness(file, "/api/excel-to-pdf");
  const [layout, setLayout] = useState("width");
  const [paper, setPaper] = useState("a3");
  const [orientation, setOrientation] = useState("auto");
  const [result, setResult] = useState<{ url: string; blob: Blob; name: string; smallText: boolean; pages: number } | null>(null);
  const resultUrl = result?.url;
  const resultBlob = result?.blob;
  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  useEffect(() => {
    if (!resultBlob || !resultUrl) return;
    let cancelled = false;
    async function checkReadability(blob: Blob) {
      try {
        const { loadPdf } = await import("@/lib/pdf-render");
        if (cancelled) return;
        const pdf = await loadPdf(new File([blob], "preview.pdf", { type: "application/pdf" }));
        try {
          for (let n = 1; !cancelled && n <= Math.min(pdf.numPages, 8); n++) {
            const page = await pdf.getPage(n);
            const content = await page.getTextContent();
            const smallText = content.items.some(item =>
              item.str && item.str.trim().length > 3 && item.transform &&
              Math.hypot(item.transform[2], item.transform[3]) < 8,
            );
            if (!smallText) continue;
            if (!cancelled) {
              setResult(current => current && current.url === resultUrl ? { ...current, smallText: true } : current);
            }
            break;
          }
        } finally { await pdf.destroy(); }
      } catch { /* The readability check is advisory. */ }
    }
    void checkReadability(resultBlob);
    return () => { cancelled = true; };
  }, [resultBlob, resultUrl]);
  async function run() {
    if (!file || busy) return;
    if (!/\.xlsx?$/i.test(file.name) || !file.size || file.size > 4 * 1024 * 1024) {
      setFailure("Choose a non-empty XLS or XLSX file up to 4 MB.");
      return;
    }
    setFailure("");
    setResult(null);
    setBusy(true);
    setTiming(null);
    trackToolEvent("tool_started", "excel-to-pdf");
    let completed = false;
    const started = performance.now();
    // Fetch the validation library concurrently with server startup/conversion.
    const pdfLibrary = import("pdf-lib").catch(() => null);
    try {
      if (!(await readiness.wait())) { setFailure(readiness.failureMessage()); return; }
      const readyAt = performance.now();
      const form = new FormData();
      form.append("file", file);
      form.append("layout", layout);
      form.append("paper", paper);
      form.append("orientation", orientation);
      const response = await submitOfficeConversion("/api/excel-to-pdf", form, () => setWaitingForSlot(true));
      if (!response.ok) {
        setFailure(await officeErrorMessage(response));
        return;
      }
      const receivedAt = performance.now();
      const officeMetric = /(?:^|,\s*)office;dur=(\d+)(?:,|$)/.exec(response.headers.get("Server-Timing") || "");
      const blob = await response.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const library = await pdfLibrary;
      const { PDFDocument } = library || await import("pdf-lib");
      const pdf = await PDFDocument.load(bytes);
      if (!pdf.getPageCount() || !pdf.getPages().some(page => page.node.Contents())) {
        throw new Error("The workbook produced no printable content.");
      }
      const finishedAt = performance.now();
      setTiming({ total: finishedAt - started, readiness: readyAt - started, request: receivedAt - readyAt, validation: finishedAt - receivedAt, office: officeMetric ? Number(officeMetric[1]) : null });
      setResult({ pages: pdf.getPageCount(), smallText: false, url: URL.createObjectURL(blob), blob, name: "lazy-pdf-" + file.name.replace(/\.xlsx?$/i, "") + ".pdf" });
      completed = true;
      notifyExport("excel-to-pdf");
      toast.success("Excel converted. Review the PDF before sharing.");
    } catch (error) {
      setFailure(error instanceof Error && error.name === "TimeoutError" ? "Conversion took too long. Please try again." : "We couldn’t convert your workbook right now. Please try again or choose another file.");
    } finally { trackToolEvent(completed ? "tool_completed" : "tool_failed", "excel-to-pdf"); setWaitingForSlot(false); setBusy(false); }
  }
  const chooseFile = (next: File | null) => { setFile(next); setResult(null); setFailure(""); };
  const selectClass = "mt-2 block w-full rounded-xl border border-border bg-background px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal disabled:opacity-60";
  return (
    <section className="mx-auto max-w-6xl space-y-5">
      <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border px-5 py-4 sm:px-7">
          <h2 className="text-lg font-semibold">Convert your workbook</h2>
          <p className="mt-1 text-sm text-muted-foreground">Choose a file, adjust the layout and preview your PDF.</p>
        </div>
        <div className="grid min-w-0 gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
          <div className="min-w-0 bg-background/40 p-5 sm:p-7" onPointerDownCapture={() => { if (!file) readiness.warm(); }} onKeyDownCapture={event => { if (!file && (event.key === "Enter" || event.key === " ")) readiness.warm(); }} onDragEnter={() => { if (!file) readiness.warm(); }}>
            <h3 className="mb-3 text-sm font-semibold">1. Excel workbook</h3>
            {!file ? <DropZone accept={{ "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel": [".xls"] }} multiple={false} maxSize={4 * 1024 * 1024} onFiles={files => chooseFile(files[0] ?? null)} hint="XLS or XLSX · Up to 4 MB" /> :
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-4">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-600"><FileText className="h-6 w-6" /></div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{file.name}</p><p className="mt-1 text-xs text-muted-foreground">{formatBytes(file.size)}</p></div>
                <Button variant="outline" size="sm" disabled={busy} onClick={() => chooseFile(null)}>Replace</Button>
              </div>}
          </div>
          <div className="min-w-0 space-y-5 border-t border-border p-5 sm:p-7 lg:border-l lg:border-t-0">
            <h3 className="text-sm font-semibold">2. PDF layout</h3>
            <p className="mt-1 text-xs text-muted-foreground">Fit to width keeps related columns together.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <label className="text-sm font-medium sm:col-span-2 lg:col-span-1">Page scaling
                <select className={selectClass} value={layout} disabled={busy} onChange={e => { setLayout(e.target.value); setResult(null); setFailure(""); }}>
                  <option value="width">Fit to width (recommended)</option><option value="fit">Fit each worksheet on one page</option><option value="original">Original workbook print settings</option>
                </select>
              </label>
              {layout !== "original" && <>
                <label className="text-sm font-medium">Paper size<select className={selectClass} value={paper} disabled={busy} onChange={e => { setPaper(e.target.value); setResult(null); setFailure(""); }}><option value="a4">A4</option><option value="a3">A3</option><option value="a2">A2 — wide tables</option><option value="a1">A1 — very wide tables</option><option value="letter">US Letter</option></select></label>
                <label className="text-sm font-medium">Orientation<select className={selectClass} value={orientation} disabled={busy} onChange={e => { setOrientation(e.target.value); setResult(null); setFailure(""); }}><option value="auto">Automatic</option><option value="landscape">Landscape</option><option value="portrait">Portrait</option></select></label>
              </>}
            </div>
            {layout === "fit" && <p className="mt-3 text-xs text-muted-foreground">Large worksheets may be difficult to read at this scale.</p>}
          {failure && <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/5 p-4"><p className="font-semibold text-sm">Conversion unsuccessful</p><p className="mt-1 text-sm text-muted-foreground">{failure}</p></div>}
          <div className="flex flex-col gap-3 border-t border-border pt-5">
            <p role="status" className="text-sm text-muted-foreground">{readiness.state === "starting" ? "Starting the conversion service… Your file has not been uploaded yet." : readiness.state === "waiting" || waitingForSlot ? "Waiting for the conversion service to finish another document…" : busy ? "Converting your workbook…" : readiness.state === "unavailable" ? "The conversion service is not ready. Try again to reconnect." : "Review the output before sharing."}</p>
            <Button variant="action" size="xl" className="w-full" disabled={!file || busy} onClick={run}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{busy ? localized.processing ?? "Converting…" : failure ? "Try again" : localized.action ?? "Convert Excel to PDF"}</Button>
          </div>
          </div>
        </div>
      </div>
      {result && timing && <details className="rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground"><summary className="cursor-pointer font-medium">Converted in {(timing.total / 1000).toFixed(1)} seconds · View timing</summary><p className="mt-2">Waiting for server: {(timing.readiness / 1000).toFixed(1)}s · Request, conversion and download: {(timing.request / 1000).toFixed(1)}s · Validation: {(timing.validation / 1000).toFixed(1)}s</p>{timing.office !== null && <p className="mt-1">Conversion engine time (included in request): {(timing.office / 1000).toFixed(1)}s</p>}</details>}
      {result && <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-lg font-semibold">Your PDF is ready</h2><p className="mt-1 text-sm text-muted-foreground">{result.pages} {result.pages === 1 ? "page" : "pages"} · {formatBytes(result.blob.size)}</p></div>
          <Button asChild variant="action"><a href={result.url} download={result.name} onClick={() => trackToolEvent("tool_download_clicked", "excel-to-pdf")}>{localized.download ?? "Download PDF"}</a></Button>
        </div>
        <div className="space-y-3 p-4 sm:p-5">
          {result.smallText && <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">Small text detected. Try A2 or A1 for better print readability.</p>}
          <a href={result.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium underline">Open full-size preview</a>
          <iframe title="Converted spreadsheet PDF preview" src={result.url} className="h-[420px] w-full rounded-xl border border-border sm:h-[640px]" />
        </div>
      </div>}
    </section>
  );
}


export function PowerPointToPdfTool(){
  const [file,setFile]=useState<File|null>(null);
  const [busy,setBusy]=useState(false);
  const [failure,setFailure]=useState("");
  const readiness=useOfficeReadiness(file,"/api/powerpoint-to-pdf");
  async function run(){
    if(!file||busy)return;
    if(!/\.pptx$/i.test(file.name)||!file.size||file.size>4*1024*1024){setFailure("Choose a non-empty PPTX up to 4 MB.");return;}
    setBusy(true);setFailure("");publishResult(null);
    trackToolEvent("tool_started","powerpoint-to-pdf");
    let completed=false;
    try{
      if(!(await readiness.wait()))throw new Error(readiness.failureMessage());
      const form=new FormData();form.append("file",file);
      const response=await submitOfficeConversion("/api/powerpoint-to-pdf",form);
      if(!response.ok)throw new Error(await officeErrorMessage(response));
      const blob=await response.blob();
      const {PDFDocument}=await import("pdf-lib");
      const pdf=await PDFDocument.load(await blob.arrayBuffer(),{updateMetadata:false});
      if(!pdf.getPageCount())throw new Error("The presentation produced no pages.");
      downloadBlob(blob,file.name.replace(/\.pptx$/i,"")+".pdf","application/pdf");
      completed=true;
    }catch(error){setFailure(error instanceof Error?error.message:"Conversion failed.");}
    finally{setBusy(false);trackToolEvent(completed?"tool_completed":"tool_failed","powerpoint-to-pdf");}
  }
  return <section className="space-y-4">
    <p className="rounded-xl border border-border bg-card p-3 text-sm">Uses LibreOffice Impress to render slides, images, text and charts. Missing fonts, animations and some PowerPoint effects may differ. Your PPTX is sent to our conversion server only when you click Convert; temporary files are removed after conversion.</p>
    {!file?<DropZone multiple={false} maxSize={4*1024*1024} accept={{"application/vnd.openxmlformats-officedocument.presentationml.presentation":[".pptx"]}} onFiles={files=>{setFile(files[0]??null);setFailure("");publishResult(null);}} hint="PPTX · Up to 4 MB"/>:<div className="flex items-center gap-3 rounded-xl border border-border p-4"><FileText className="h-8 w-8 shrink-0"/><div className="min-w-0 flex-1"><p className="break-all font-medium">{file.name}</p><p className="text-sm text-muted-foreground">{formatBytes(file.size)}</p></div><Button variant="outline" disabled={busy} onClick={()=>{setFile(null);setFailure("");publishResult(null);}}>Replace</Button></div>}
    {failure&&<p role="alert" className="rounded-xl border border-red-500/30 p-3 text-sm text-destructive">{failure}</p>}
    {readiness.state==="starting"&&<p role="status" className="text-sm text-muted-foreground">Preparing the conversion server. The first request may take longer.</p>}
    {readiness.state==="waiting"&&<p role="status" className="text-sm text-muted-foreground">Waiting for the conversion service to finish another document…</p>}
    <Button variant="action" size="xl" className="w-full" disabled={!file||busy} onClick={()=>void run()}>{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{busy?"Converting presentation…":"Convert PowerPoint to PDF"}</Button>
  </section>;
}

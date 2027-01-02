import { SiteText, useSiteStrings } from "@/lib/site-copy";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useId, useRef, useState } from "react";
import { useToolLanguage } from "@/lib/use-tool-language";
import { Download, X, FileCheck2, FileText, ShieldCheck, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publishResult, useLastResult } from "@/lib/result-store";
import { formatBytes } from "@/lib/download";
import { DEFAULT_LOCAL_FILE_LIMIT, stageFiles } from "@/lib/pending-files";
import { MAX_COMPRESSION_FILE_SIZE, parseCompressionSize, readTargetBytes, uploadSizePresets } from "@/lib/compression-target";
import { toast } from "sonner";

const pdfActions = [
  { slug: "compress-pdf", label: "Open in Compress PDF", maxSize: MAX_COMPRESSION_FILE_SIZE },
  { slug: "edit-pdf", label: "Open in Edit PDF", maxSize: DEFAULT_LOCAL_FILE_LIMIT },
  { slug: "rotate-pdf", label: "Open in Rotate PDF", maxSize: DEFAULT_LOCAL_FILE_LIMIT },
] as const;

function PdfResultActions({ source, name, toolSlug, photoUploadLimit }: { source: Blob; name: string; toolSlug: string; photoUploadLimit?: string }) {
  const navigate = useNavigate();
  const t = useSiteStrings([
    "Set in Compress PDF", ...uploadSizePresets.map(({ label }) => label),
    "The tool could not open. Please try again.",
  ]);
  const limitId = useId();
  const [limit, setLimit] = useState(photoUploadLimit ?? "");
  const [opening, setOpening] = useState<string | null>(null);
  const navigating = useRef(false);
  const actions = pdfActions.filter(action => action.slug !== toolSlug && source.size <= action.maxSize);
  const canCompress = actions.some(action => action.slug === "compress-pdf");
  const target = parseCompressionSize(limit);
  const targetBytes = target && readTargetBytes(target.target, target.unit);
  const customTarget = photoUploadLimit && !uploadSizePresets.some(preset => preset.value === photoUploadLimit)
    ? parseCompressionSize(photoUploadLimit) : undefined;

  async function openTool(slug: (typeof pdfActions)[number]["slug"]) {
    if (navigating.current) return;
    navigating.current = true;
    setOpening(slug);
    const clearStaged = stageFiles(slug, [new File([source], name, { type: "application/pdf" })]);
    try {
      await navigate({
        to: "/$slug",
        params: { slug },
        search: slug === "compress-pdf" && limit ? { maxSize: limit } : {},
      });
    } catch {
      clearStaged();
      toast.error(t("The tool could not open. Please try again."));
    } finally {
      navigating.current = false;
      setOpening(null);
    }
  }

  if (!actions.length && !targetBytes) return null;

  return (
    <div className="flex flex-wrap items-end gap-3 border-b border-border px-4 py-4 sm:px-7">
      {(canCompress || targetBytes) && <div className="min-w-0 flex-1 basis-56">
        {canCompress && <>
          <label htmlFor={limitId} className="block text-sm font-medium"><SiteText source="Upload size limit" /></label>
          <select id={limitId} value={limit} onChange={event => setLimit(event.target.value)} disabled={opening !== null}
            className="mt-1 block min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm sm:max-w-xs">
            <option value="">{t("Set in Compress PDF")}</option>
            {uploadSizePresets.map(({ value, label }) => <option key={value} value={value}>{t(label)}</option>)}
            {customTarget && <option value={photoUploadLimit}>{customTarget.target} {customTarget.unit}</option>}
          </select>
        </>}
        {!!targetBytes && <p role="status" className="mt-2 text-sm text-muted-foreground">
          <SiteText source={source.size <= targetBytes ? "PDF meets the selected size limit." : "PDF exceeds the selected size limit."} />
        </p>}
      </div>}
      {!!actions.length && <div className="flex w-full flex-wrap gap-2 sm:w-auto">
        {actions.map(({ slug, label }) => (
          <Button key={slug} type="button" variant="outline" className="min-h-11 flex-1 sm:flex-none" disabled={opening !== null}
            onClick={() => void openTool(slug)}>
            <SiteText source={opening === slug ? "Opening tool…" : label} />
          </Button>
        ))}
      </div>}
    </div>
  );
}

export function ResultPreview({ toolSlug, photoUploadLimit }: { toolSlug: string; photoUploadLimit?: string }) {
  const localized = useToolLanguage();
  const result = useLastResult();

  useEffect(() => {
    if (!result) return;
    // A tool can put its verification summary immediately before the preview.
    const timer = window.setTimeout(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = document.querySelector("[data-result-scroll-target]") ?? document.getElementById("result-preview");
      target?.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    }, 50);
    return () => window.clearTimeout(timer);
  }, [result]);

  if (!result) return null;
  const sizeLimit = result.sizeLimit;
  const exceedsSizeLimit = sizeLimit !== undefined && result.size > sizeLimit;
  return (
        <section
          id="result-preview"
          className="mt-8 scroll-mt-24 w-full max-w-full overflow-hidden rounded-2xl border border-border bg-card shadow-[0_24px_70px_-40px_var(--ink)] sm:mt-10 sm:rounded-3xl"
        >
          {/* Header */}
          <div className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-5">
            <div className="flex min-w-0 items-center gap-3 sm:gap-3.5">
              <div className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-xl bg-signal-soft text-foreground sm:h-11 sm:w-11">
                {exceedsSizeLimit ? <TriangleAlert className="h-5 w-5" /> : <FileCheck2 className="h-5 w-5" />}
              </div>
              <div className="min-w-0">
                <div className="font-display text-xl leading-tight sm:text-2xl">{exceedsSizeLimit ? <SiteText source="File exceeds the size limit" /> : <SiteText source="Your file is ready" />}</div>
                <div className="mt-0.5 text-sm text-muted-foreground"><SiteText source="Review the result before downloading."/></div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <a href={result.url} download={result.name}>
                  <Download className="mr-2 h-5 w-5" />
                  {result.mime === "application/zip" ? "Download ZIP" : localized.download ?? "Download file"}
                </a>
              </Button>
              <Button variant="ghost" size="icon" onClick={() => publishResult(null)} aria-label="Dismiss preview" className="shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {result.pdfSource && (
            <PdfResultActions key={`${result.url}:${photoUploadLimit ?? ""}`} source={result.pdfSource} name={result.name} toolSlug={toolSlug} photoUploadLimit={photoUploadLimit} />
          )}
          {/* Body */}
          <div className="grid w-full max-w-full grid-cols-1 gap-0 lg:grid-cols-[minmax(0,1fr)_300px]">
            {/* Preview pane */}
            <div className="min-w-0 max-w-full border-b border-border bg-secondary/35 p-3 sm:p-6 lg:border-b-0 lg:border-r">
              {result.mime === "application/pdf" ? (
                <PdfCanvasPreview url={result.url} name={result.name} />
              ) : result.mime.startsWith("image/") ? (
                <div className="grid min-h-[220px] w-full max-w-full place-items-center rounded-xl bg-white p-4 shadow-inner sm:min-h-[300px] sm:p-5">
                  <img src={result.url} alt={result.name} className="max-h-[60vh] w-full max-w-full object-contain sm:max-h-[420px]" />
                </div>
              ) : result.mime === "application/zip" && /^lazy-pdf-((jpg|png)-pages|embedded-images)\.zip$/.test(result.name) ? (
                <ImageArchivePreview key={result.url} url={result.url} />
              ) : result.mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ? (
                <DocxPreview url={result.url} />
              ) : result.mime.startsWith("text/") ? (
                <TextPreview url={result.url} />
              ) : (
                <div className="grid min-h-[220px] w-full place-items-center rounded-xl bg-secondary px-4 text-center text-sm text-muted-foreground sm:min-h-[300px]">
                  No inline preview for this file type — download to view.
                </div>
              )}
            </div>

            {/* Details / actions pane */}
            <aside className="flex w-full max-w-full flex-col justify-between gap-6 p-4 sm:gap-8 sm:p-7">
              <div className="min-w-0">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:mb-4">
                  <FileText className="h-4 w-4 flex-shrink-0" />
                  Output file
                </div>
                <div className="break-words text-base font-semibold leading-snug sm:text-lg">{result.name}</div>
                <dl className="mt-4 divide-y divide-border border-y border-border text-sm sm:mt-5">
                  <div className="flex justify-between gap-4 py-2.5 sm:py-3">
                    <dt className="text-muted-foreground">Format</dt>
                    <dd className="font-medium uppercase">{result.mime.split("/").pop()}</dd>
                  </div>
                  <div className="flex justify-between gap-4 py-2.5 sm:py-3">
                    <dt className="text-muted-foreground">Size</dt>
                    <dd className="font-medium">{formatBytes(result.size)}</dd>
                  </div>
                  {exceedsSizeLimit && (
                    <div className="flex justify-between gap-4 py-2.5 sm:py-3">
                      <dt className="text-muted-foreground"><SiteText source="Maximum upload size" /></dt>
                      <dd className="font-medium">{formatBytes(sizeLimit)}</dd>
                    </div>
                  )}
                </dl>
                <div className="mt-4 flex gap-2 text-xs leading-relaxed text-muted-foreground sm:mt-5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-signal" />
                  Review the output before sharing. Processing varies by tool.
                </div>
              </div>

            </aside>
          </div>

          {!exceedsSizeLimit && (
            <div className="hidden items-center justify-between border-t border-border px-5 py-3 text-xs text-muted-foreground sm:flex sm:px-7">
              <span>Output generated successfully</span>
              <span>Ready to use</span>
            </div>
          )}

        </section>
  );
}

// Only used for our own generated image archives, never arbitrary uploaded ZIPs.
function ImageArchivePreview({url}:{url:string}) {
  const sourcePage=(name:string)=>Number(/^page-(\d+)/.exec(name)?.[1]??0);
  const [archive,setArchive]=useState<import("jszip") | null>(null);
  const [names,setNames]=useState<string[]>([]);
  const [selected,setSelected]=useState(0);
  const [image,setImage]=useState<{url:string;name:string;size:number}|null>(null);
  const [failed,setFailed]=useState(false);
  const [loading,setLoading]=useState(true);
  useEffect(()=>{
    let active=true;
    (async()=>{
      try {
        const {default:JSZip}=await import("jszip");
        const response=await fetch(url);
        if(!response.ok)throw new Error("Archive unavailable");
        const zip=await JSZip.loadAsync(await response.arrayBuffer());
        const files=Object.keys(zip.files).filter(name=>/^page-\d+(?:-image-\d+)?\.(jpg|png)$/.test(name)&&!zip.files[name].dir).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
        if(!files.length)throw new Error("No page images");
        if(active){setNames(files);setArchive(zip);}
      }catch{if(active){setFailed(true);setLoading(false);}}
    })();
    return()=>{active=false;};
  },[url]);
  useEffect(()=>{
    if(!archive||!names[selected])return;
    let active=true;
    let objectUrl:string|undefined;
    setLoading(true);setFailed(false);setImage(null);
    const name=names[selected];
    (async()=>{
      try{
        const bytes=await archive.file(name)!.async("arraybuffer");
        if(!active)return;
        const blob=new Blob([bytes],{type:name.endsWith(".jpg")?"image/jpeg":"image/png"});
        objectUrl=URL.createObjectURL(blob);
        setImage({url:objectUrl,name,size:blob.size});
      }catch{if(active)setFailed(true);}
      finally{if(active)setLoading(false);}
    })();
    return()=>{active=false;if(objectUrl)URL.revokeObjectURL(objectUrl);};
  },[archive,names,selected]);
  return <div className="space-y-3 rounded-xl bg-card p-3">
    <p className="font-semibold">Converted images {names.length>0&&"("+names.length+")"}</p>
    <p className="text-xs text-muted-foreground">Preview and download each converted page separately, or download the ZIP to save all converted images at once.</p>
    {names.length>0&&<div className="flex items-center gap-2"><Button type="button" variant="outline" size="sm" disabled={selected===0} onClick={()=>setSelected(i=>i-1)}>Previous</Button><label className="min-w-0 flex-1"><span className="sr-only">Preview page</span><select className="w-full rounded-lg border border-border bg-background p-2 text-sm" value={selected} onChange={e=>setSelected(Number(e.target.value))}>{names.map((name,i)=><option key={name} value={i}>{name.includes("-image-")?name.replace(/\.png$/,""): "Page "+sourcePage(name)} ({i+1} of {names.length})</option>)}</select></label><Button type="button" variant="outline" size="sm" disabled={selected===names.length-1} onClick={()=>setSelected(i=>i+1)}>Next</Button></div>}
    <div className="relative grid h-[min(45dvh,420px)] min-h-[160px] place-items-center overflow-hidden rounded-lg bg-white p-2" aria-busy={loading}>
      {loading ? <p role="status" className="text-center text-sm text-slate-600">Preparing image preview…</p> : failed ? <p role="status" className="px-3 text-center text-sm text-slate-600">Image preview is unavailable. You can still download the converted images in the ZIP.</p> : image ? <img src={image.url} alt={"Converted page "+sourcePage(image.name)} className="absolute inset-0 h-full w-full object-contain p-2"/> : null}
    </div>
    <div className="min-h-20 space-y-2">
      {!loading&&!failed&&image&&<><p className="break-all text-xs text-muted-foreground">{image.name} · {formatBytes(image.size)}</p><Button asChild variant="outline" className="w-full"><a href={image.url} download={image.name}><Download className="mr-2 h-4 w-4"/>Download this image</a></Button></>}
    </div>
  </div>;
}

function TextPreview({ url }: { url: string }) {
  const [text, setText] = useState<string>("");
  useEffect(() => {
    let cancelled = false;
    fetch(url)
      .then((r) => r.text())
      .then((t) => {
        if (!cancelled) setText(t.slice(0, 8000));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [url]);
  return (
    <pre className="h-[60vh] max-h-[420px] w-full max-w-full overflow-auto whitespace-pre-wrap break-words rounded-xl bg-white p-3 text-xs text-ink sm:h-[420px] sm:p-4">
      {text || "Loading…"}
    </pre>
  );
}

function DocxPreview({ url }: { url: string }) {
  const [html, setHtml] = useState<string>("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setHtml("");
    setFailed(false);

    (async () => {
      try {
        const { default: mammoth } = await import("mammoth/mammoth.browser");
        const response = await fetch(url);
        const result = await mammoth.convertToHtml({ arrayBuffer: await response.arrayBuffer() });
        if (!cancelled) setHtml(result.value);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <div className="h-[65vh] max-h-[520px] w-full max-w-full overflow-auto rounded-xl bg-slate-200/70 shadow-inner sm:h-[620px] sm:max-h-none sm:p-4">
      {failed ? (
        <div className="grid h-full min-h-[220px] place-items-center px-4 text-center text-sm text-muted-foreground sm:min-h-[300px]">
          This Word document could not be previewed. Download it to view.
        </div>
      ) : html ? (
        <article className="prose prose-sm mx-auto min-h-full w-full max-w-full break-words bg-white px-4 py-6 text-ink shadow-lg prose-headings:font-display prose-headings:text-ink prose-p:text-ink prose-a:break-all prose-a:text-signal sm:max-w-3xl sm:px-8 sm:py-10">
          <iframe title="Word document preview" sandbox="" srcDoc={html} className="min-h-[400px] w-full" />
        </article>
      ) : (
        <div className="grid h-full min-h-[220px] place-items-center text-xs text-muted-foreground animate-pulse sm:min-h-[300px]">
          Generating Word preview...
        </div>
      )}
    </div>
  );
}

function PdfCanvasPreview({ url, name }: { url: string; name: string }) {
  const [pages, setPages] = useState<string[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    let pdf: Awaited<ReturnType<typeof import("@/lib/pdf-render")["loadPdf"]>> | undefined;
    setPages([]);
    setTotal(0);
    setLoading(true);
    setFailed(false);

    (async () => {
      try {
        const { loadPdf, renderPdfPageToCanvas, canvasToBlob } = await import("@/lib/pdf-render");
        const res = await fetch(url);
        if (!res.ok) throw new Error("Could not load PDF preview.");
        const blob = await res.blob();
        const file = new File([blob], name, { type: "application/pdf" });
        pdf = await loadPdf(file);

        if (cancelled) return;
        setTotal(pdf.numPages);

        const previewCount = Math.min(pdf.numPages, 8);
        for (let i = 1; i <= previewCount; i++) {
          if (cancelled) return;

          const canvas = await renderPdfPageToCanvas(pdf, i, window.matchMedia("(max-width: 639px)").matches ? 0.9 : 1.3); // Lower preview-only resolution on small screens
          let b: Blob;
          try { b = await canvasToBlob(canvas, "image/png"); }
          finally { canvas.width = 0; canvas.height = 0; }
          if (cancelled) return;
          const u = URL.createObjectURL(b);
          urls.push(u);

          if (!cancelled) {
            setPages((prev) => [...prev, u]);
          }
        }
      } catch (error) {
        if (!cancelled) setFailed(true);
        console.warn("PDF preview rendering failed", error);
      } finally {
        try { await pdf?.destroy(); } catch { /* Preview cleanup is best effort. */ }
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      urls.forEach(u => URL.revokeObjectURL(u));
    };
  }, [url, name]);

  return (
    <div className="h-[65vh] max-h-[520px] w-full max-w-full overflow-auto rounded-xl bg-slate-200/70 p-3 shadow-inner sm:h-[620px] sm:max-h-none sm:p-4">
      {loading && pages.length === 0 && (
        <div className="grid h-full place-items-center px-4 text-center text-xs text-muted-foreground animate-pulse">
          Generating core file previews...
        </div>
      )}
      <div className="flex w-full max-w-full flex-col items-center gap-4 sm:gap-5">
        {pages.map((src, i) => (
          <div key={i} className="relative flex w-full max-w-full flex-col items-center">
            <div className="w-full max-w-md rounded-sm bg-white p-1 shadow-lg">
              <img src={src} alt={`Page ${i + 1}`} className="block h-auto w-full border border-border/40" />
            </div>
            <span className="mt-1 text-[10px] font-medium text-muted-foreground">
              Page {i + 1} of {total}
            </span>
          </div>
        ))}
        {loading && pages.length > 0 && (
          <div className="mt-2 animate-pulse text-xs font-medium text-signal">
            Rendering preview ({pages.length} / {Math.min(total, 8)})...
          </div>
        )}
        {!loading && (failed || pages.length === 0) && <p role="status" className="p-4 text-sm text-muted-foreground">Some or all preview pages could not be rendered. <a href={url} target="_blank" rel="noopener noreferrer" className="underline">Open PDF in your browser</a> or download the file to review it.</p>}
        {!loading && total > 8 && (
          <div className="rounded-full bg-secondary px-3 py-1.5 text-center text-xs text-muted-foreground">
            Preview shows the first 8 of {total} pages. The download includes every page.
          </div>
        )}
      </div>
    </div>
  );
}

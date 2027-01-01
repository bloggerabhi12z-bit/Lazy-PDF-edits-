import JSZip from "jszip";
import { parsePageRanges } from "@/lib/page-ranges";
import { useToolLanguage } from "@/lib/use-tool-language";
import { useEffect, useRef, useState } from "react";
import { publishResult } from "@/lib/result-store";
import { trackToolEvent } from "@/lib/privacy-consent";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadBlob } from "@/lib/download";
import { canvasToBlob, loadPdf, renderPdfPageToCanvas } from "@/lib/pdf-render";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function SplitTool() {
  const localized = useToolLanguage("split-pdf");
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [busy, setBusy] = useState(false);
  const [reading, setReading] = useState(false);
  const [multi,setMulti]=useState(false);
  const [ranges,setRanges]=useState("");
  const [separate,setSeparate]=useState(false);
  const selection = useRef(0);
  useEffect(() => () => { selection.current++; }, []);
  function resetFile() { selection.current++; setFile(null); setPageCount(0); setThumbnails([]); setRangeAnchor(null); setRanges(""); setReading(false); publishResult(null); }
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [rangeAnchor, setRangeAnchor] = useState<number | null>(null);

  async function onFiles(files: File[]) {
    const f = files[0];
    if (!f || busy || reading) return;
    const id = ++selection.current;
    setReading(true); setPageCount(0); setThumbnails([]); setRangeAnchor(null); publishResult(null);
    setFile(f); setRanges("");
    try {
      const doc = await PDFDocument.load(new Uint8Array(await f.arrayBuffer()));
      if (id !== selection.current) return;
      if (!doc.getPageCount()) throw new Error("No pages.");
      setPageCount(doc.getPageCount());
      setFrom(1);
      setTo(doc.getPageCount());
    } catch {
      if (id === selection.current) { resetFile(); toast.error("Could not read that PDF. Check whether it is locked or damaged."); }
    } finally { if (id === selection.current) setReading(false); }
  }

  // Render a thumbnail per page so the user can see what they're selecting,
  // instead of guessing page numbers blind.
  useEffect(() => {
    let cancelled = false;
    const urls: string[] = [];
    setThumbnails([]);

    if (!file || !pageCount) {
      setThumbnails([]);
      return;
    }

    (async () => {
      try {
        const pdf = await loadPdf(file);
        try {
        for (let pageNumber = 1; pageNumber <= Math.min(pageCount, 100); pageNumber += 1) {
          if (cancelled) return;
          const canvas = await renderPdfPageToCanvas(pdf, pageNumber, 0.35);
          let blob: Blob;
          try { blob = await canvasToBlob(canvas, "image/jpeg", 0.7); } finally { canvas.width = 0; canvas.height = 0; }
          if (cancelled) return;
          const url = URL.createObjectURL(blob);
          urls.push(url);
          if (!cancelled) setThumbnails((prev) => [...prev, url]);
        }
        } finally { await pdf.destroy().catch(() => {}); }
      } catch {
        // Password-protected or malformed — the numeric inputs still work.
      }
    })();

    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, pageCount]);

  function selectPage(pageNumber: number) {
    if (busy || reading || multi) return;
    publishResult(null);
    if (rangeAnchor === null) {
      setRangeAnchor(pageNumber);
      setFrom(pageNumber);
      setTo(pageNumber);
    } else {
      setFrom(Math.min(rangeAnchor, pageNumber));
      setTo(Math.max(rangeAnchor, pageNumber));
      setRangeAnchor(null);
    }
  }

  async function split() {
    if (!file || busy || reading) return;
    if (!multi && (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > pageCount || from > to)) {
      toast.error(`Enter a range between 1 and ${pageCount}.`);
      return;
    }
    let groups:number[][];
    try {groups=parsePageRanges(multi?ranges:from+"-"+to,pageCount);} catch(error){toast.error(error instanceof Error?error.message:"Invalid page range.");return;}
    const id = selection.current;
    setBusy(true); publishResult(null); trackToolEvent("tool_started", "split");
    try {
      const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      async function copy(indices:number[]) {
        const out=await PDFDocument.create();
        const pages=await out.copyPages(src,indices);
        pages.forEach(p=>out.addPage(p));
        const bytes=await out.save({useObjectStreams:true,addDefaultPage:false});
        if((await PDFDocument.load(bytes,{updateMetadata:false})).getPageCount()!==indices.length)throw new Error("Page count mismatch.");
        return bytes;
      }
      if(multi&&separate){
        const zip=new JSZip();
        for(let k=0;k<groups.length;k++){const indices=groups[k];zip.file("range-"+(k+1)+"-"+(indices[0]+1)+"-"+(indices[indices.length-1]+1)+".pdf",await copy(indices));}
        const blob=await zip.generateAsync({type:"blob"});
        if(id!==selection.current)return;
        downloadBlob(blob,"lazy-pdf-ranges.zip","application/zip");
      } else {
        const bytes=await copy(groups.flat());
        if(id!==selection.current)return;
        downloadBlob(bytes,multi?"lazy-pdf-selected-pages.pdf":`lazy-pdf-split-${from}-${to}.pdf`, "application/pdf", { offerPdfActions: true });
      }
      trackToolEvent("tool_completed", "split");
      toast.success("Split PDF ready.");
    } catch {
      trackToolEvent("tool_failed", "split");
      if (id === selection.current) toast.error("Split failed. Check your PDF and selected page range.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone
          onFiles={onFiles}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
          hint="Drop one PDF to split."
        />
      ) : (
        <SingleFilePicker file={file} onChange={() => { if (!busy) resetFile(); }}>
          <div className="text-xs text-muted-foreground mb-4">{reading ? "Reading PDF…" : `${pageCount} pages`}</div>

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">

          {/* Range preview — mirrors iLovePDF's dashed "Range" box: shows the
              endpoints of the current selection, collapsing the middle with
              "..." once the range gets long, instead of always showing every page. */}
          {!multi && thumbnails.length > 0 && (
            <div className="mb-6">
              <div className="mb-2 text-sm font-medium text-foreground">Range 1</div>
              <div className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-dashed border-border p-4">
                {(() => {
                  const valid = Number.isInteger(from) && Number.isInteger(to) && from >= 1 && to <= pageCount && from <= to;
                  const shown = !valid ? [] : to - from < 5 ? Array.from({ length: to - from + 1 }, (_, i) => from + i) : [from, from + 1, null, to - 1, to];
                  return shown.map((pageNumber, idx) =>
                    pageNumber === null ? (
                      <span key={`ellipsis-${idx}`} className="text-lg font-semibold text-muted-foreground">
                        …
                      </span>
                    ) : (
                      <div
                        key={pageNumber}
                        className="relative aspect-[3/4] w-16 overflow-hidden rounded-md border border-border/60 bg-white shadow-sm"
                      >
                        {thumbnails[pageNumber - 1] && (
                          <img
                            src={thumbnails[pageNumber - 1]}
                            alt={`Page ${pageNumber}`}
                            className="h-full w-full object-contain"
                          />
                        )}
                        <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded bg-card/90 px-1 text-[9px] font-semibold text-muted-foreground">
                          {pageNumber}
                        </span>
                      </div>
                    ),
                  );
                })()}
              </div>
            </div>
          )}

          <div className="grid gap-4 self-start rounded-2xl border border-border bg-secondary/35 p-4 sm:grid-cols-2 lg:col-start-2 lg:row-start-1 lg:grid-cols-1">
            <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2 lg:col-span-1"><input type="checkbox" checked={multi} disabled={busy||reading} onChange={e=>{setMulti(e.target.checked);publishResult(null);}}/>Multiple page ranges</label>
            {multi?<div className="space-y-3 sm:col-span-2 lg:col-span-1"><Label htmlFor="page-ranges">Pages or ranges</Label><Input id="page-ranges" value={ranges} placeholder="1-3, 5, 8-10" disabled={busy||reading} onChange={e=>{setRanges(e.target.value);publishResult(null);}}/><p className="text-xs text-muted-foreground">Enter comma-separated page ranges in the desired order.</p><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={separate} disabled={busy} onChange={e=>{setSeparate(e.target.checked);publishResult(null);}}/>Save each range as a separate PDF in ZIP</label></div>:<>
            <div>
              <Label htmlFor="from">From page</Label>
              <Input
                id="from"
                type="number"
                min={1}
                max={pageCount}
                value={from}
                disabled={busy || reading}
                onChange={(e) => {
                  publishResult(null);
                  setRangeAnchor(null);
                  setFrom(+e.target.value);
                }}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="to">To page</Label>
              <Input
                id="to"
                type="number"
                min={1}
                max={pageCount}
                value={to}
                disabled={busy || reading}
                onChange={(e) => {
                  publishResult(null);
                  setRangeAnchor(null);
                  setTo(+e.target.value);
                }}
                className="mt-1"
              />
            </div>
            </>}
            <Button variant="action" size="xl" onClick={split} disabled={!file || busy || reading || !pageCount || (multi?!ranges.trim():!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > pageCount || from > to)} className="mt-2 w-full">
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {busy && localized.processing ? localized.processing : localized.action ?? "Extract pages"}
            </Button>
          </div>

          {!multi && thumbnails.length > 0 && (
            <>
              <div className="mb-2 mt-6 text-xs text-muted-foreground">
                {pageCount > 100 ? "First 100 page previews · use the range fields for other pages" : "Click one page to start a range, click another to finish it"}
              </div>
              <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 md:grid-cols-8 lg:col-start-1 lg:row-start-2">
                {thumbnails.map((url, i) => {
                  const pageNumber = i + 1;
                  const inRange = pageNumber >= from && pageNumber <= to;
                  const isAnchor = rangeAnchor === pageNumber;
                  return (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => selectPage(pageNumber)}
                      className={`group relative aspect-[3/4] overflow-hidden rounded-lg border-2 bg-white shadow-sm transition-all ${
                        inRange
                          ? "border-signal ring-2 ring-signal/30"
                          : "border-border/60 hover:border-signal/50"
                      } ${isAnchor ? "ring-2 ring-signal" : ""}`}
                    >
                      <img src={url} alt={`Page ${pageNumber}`} className="h-full w-full object-contain" />
                      {inRange && (
                        <div className="absolute inset-0 bg-signal/10">
                          <div className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-signal text-signal-foreground">
                            <Check className="h-3 w-3" />
                          </div>
                        </div>
                      )}
                      <span className="absolute bottom-0.5 left-0.5 rounded bg-card/90 px-1 text-[9px] font-semibold text-muted-foreground">
                        {pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
          </div>
        </SingleFilePicker>
      )}
    </div>
  );
}

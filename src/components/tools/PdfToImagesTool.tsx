import { useEffect, useRef, useState } from "react";
import JSZip from "jszip";
import { Check, ChevronLeft, ChevronRight, Eye, FileText, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { DropZone } from "@/components/site/DropZone";
import { ToolProgressBar } from "@/components/site/ToolProgressBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canvasToBlob, loadPdf, renderPdfPageToCanvas } from "@/lib/pdf-render";
import { downloadBlob, formatBytes } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { parsePageRanges } from "@/lib/page-ranges";
import { trackToolEvent } from "@/lib/privacy-consent";
import { useToolLanguage } from "@/lib/use-tool-language";
import { SiteText, useSiteStrings } from "@/lib/site-copy";

type ImageType = "jpg" | "png";
type Mode = "zip" | "selected" | "single";
const QUALITY = [
  {dpi:96,label:"Smaller files",description:"Best for quick sharing and smaller images."},
  {dpi:144,label:"Standard quality",description:"A balance of image clarity and file size."},
  {dpi:216,label:"High quality",description:"Sharper text and more image detail."},
  {dpi:300,label:"Print quality",description:"Maximum available detail; larger files."},
] as const;
const BATCH = 12;
const mimeFor = (type:ImageType) => type === "jpg" ? "image/jpeg" : "image/png";
const pageName = (page:number,type:ImageType) => "page-"+String(page).padStart(3,"0")+"."+type;
async function renderImage(pdf:Awaited<ReturnType<typeof loadPdf>>,page:number,type:ImageType,dpi:number) {
  const canvas=await renderPdfPageToCanvas(pdf,page,dpi/72);
  try {
    const blob=await canvasToBlob(canvas,mimeFor(type),type==="jpg"?0.98:undefined);
    if(!blob.size||blob.type!==mimeFor(type))throw new Error("Could not encode page "+page+".");
    return {blob,width:canvas.width,height:canvas.height};
  } finally {canvas.width=0;canvas.height=0;}
}

function QualityPreviewImage({file,password,type,dpi,page}:{file:File;password:string;type:ImageType;dpi:number;page:number}) {
  const [image,setImage]=useState<{url:string;size:number;width:number;height:number}|null>(null);
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    let active=true;
    let url:string|undefined;
    let pdf:Awaited<ReturnType<typeof loadPdf>>|undefined;
    (async()=>{
      try {
        pdf=await loadPdf(file,password);
        if(!active)return;
        const out=await renderImage(pdf,page,type,dpi);
        if(!active)return;
        url=URL.createObjectURL(out.blob);
        setImage({url,size:out.blob.size,width:out.width,height:out.height});
      } catch {if(active)setFailed(true);}
      finally {await pdf?.destroy();}
    })();
    return()=>{active=false;if(url)URL.revokeObjectURL(url);void pdf?.destroy();};
  },[file,password,type,dpi,page]);
  // The image, loading and error states occupy the exact same frame.
  // Absolute positioning prevents the natural image aspect ratio from
  // changing the dialog height, even while a new page is being rendered.
  return <>
    <div data-testid="quality-preview-frame" className="relative min-h-0 w-full flex-1 overflow-hidden rounded-lg bg-white">
      {failed?<div className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-slate-700" role="alert"><SiteText source="Could not preview this page. Check the PDF and its password."/></div>
      :image?<img src={image.url} alt={"Output preview page "+page} draggable={false} className="absolute inset-0 h-full w-full select-none object-contain p-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"/>
      :<div role="status" className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-sm text-slate-600"><Loader2 className="h-6 w-6 motion-safe:animate-spin" aria-hidden="true"/><SiteText source="Preparing image preview…"/></div>}
    </div>
    <p className="flex h-8 shrink-0 items-center justify-center text-center text-xs tabular-nums text-muted-foreground" aria-live="polite">{image? <>{image.width} × {image.height} px · {formatBytes(image.size)} · {type.toUpperCase()}</> : type.toUpperCase()}</p>
  </>;
}

type PreviewSelection = {pages:number[];startIndex:number};
function QualityPreview({file,password,type,dpi,selection,onClose}:{file:File;password:string;type:ImageType;dpi:number;selection:PreviewSelection;onClose:()=>void}) {
  const {pages,startIndex}=selection;
  const [index,setIndex]=useState(startIndex);
  const touch=useRef<{x:number;y:number}|null>(null);
  const page=pages[index];
  const t=useSiteStrings(["Previous image","Next image","Preview page","Swipe left or right to see more images."]);
  const move=(delta:number)=>setIndex(i=>Math.min(pages.length-1,Math.max(0,i+delta)));
  const quality=QUALITY.find(q=>q.dpi===dpi)??QUALITY[1];
  return <Dialog open onOpenChange={open=>{if(!open)onClose();}}>
    <DialogContent className="flex h-[min(90dvh,780px)] max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-3xl flex-col gap-2 overflow-y-auto rounded-xl p-3 sm:gap-3 sm:p-5" onKeyDown={event=>{
      if(event.target instanceof HTMLElement&&event.target.closest("select,input,textarea,[contenteditable=true]"))return;
      if(event.key==="ArrowLeft"){event.preventDefault();move(-1);}
      if(event.key==="ArrowRight"){event.preventDefault();move(1);}
    }}>
      <DialogHeader className="shrink-0 pr-6">
        <DialogTitle><SiteText source="Output preview"/> · <SiteText source="Page"/> {page}</DialogTitle>
        <DialogDescription><SiteText source={quality.label}/> · {type.toUpperCase()}. <SiteText source="Review your images at the selected quality before converting."/></DialogDescription>
      </DialogHeader>
      {pages.length>1&&<div className="flex shrink-0 items-center justify-between gap-2">
        <Button type="button" variant="outline" size="sm" aria-label={t("Previous image")} disabled={index===0} onClick={()=>move(-1)}><ChevronLeft className="h-5 w-5"/><span className="hidden sm:inline"><SiteText source="Previous"/></span></Button>
        <div className="min-w-0 flex-1 text-center" aria-live="polite" aria-atomic="true">
          <p className="text-sm font-semibold"><SiteText source="Image"/> {index+1} / {pages.length}</p>
          <p className="text-xs text-muted-foreground"><SiteText source="PDF page"/> {page}</p>
        </div>
        <Button type="button" variant="outline" size="sm" aria-label={t("Next image")} disabled={index===pages.length-1} onClick={()=>move(1)}><span className="hidden sm:inline"><SiteText source="Next"/></span><ChevronRight className="h-5 w-5"/></Button>
      </div>}
      <div data-testid="quality-preview-swipe" className="flex min-h-[120px] flex-1 flex-col gap-1 rounded-lg bg-secondary/40 p-2" style={{touchAction:"pan-y pinch-zoom"}}
        onTouchStart={event=>{touch.current=event.touches.length===1?{x:event.touches[0].clientX,y:event.touches[0].clientY}:null;}}
        onTouchMove={event=>{if(event.touches.length!==1)touch.current=null;}}
        onTouchCancel={()=>{touch.current=null;}}
        onTouchEnd={event=>{
          const start=touch.current;touch.current=null;
          if(!start||event.changedTouches.length!==1||event.touches.length!==0)return;
          const dx=event.changedTouches[0].clientX-start.x,dy=event.changedTouches[0].clientY-start.y;
          if(Math.abs(dx)>=45&&Math.abs(dx)>Math.abs(dy)*1.3)move(dx<0?1:-1);
        }}>
        <QualityPreviewImage key={page+":"+dpi+":"+type} file={file} password={password} type={type} dpi={dpi} page={page}/>
      </div>
      {pages.length>1&&<>
        <p className="shrink-0 text-center text-xs text-muted-foreground"><SiteText source="Swipe left or right to see more images."/></p>
        {pages.length<=500?<label className="flex shrink-0 items-center gap-2 text-sm"><span className="shrink-0">{t("Preview page")}</span><select className="min-w-0 flex-1 rounded-lg border border-border bg-background p-2" value={index} onChange={event=>setIndex(Number(event.target.value))}>{pages.map((p,i)=><option key={p} value={i}>PDF page {p} ({i+1}/{pages.length})</option>)}</select></label>:null}
        {pages.length<=12&&<div className="flex shrink-0 justify-start gap-1 overflow-x-auto sm:justify-center" aria-label="Preview image position">{pages.map((p,i)=><button type="button" key={p} aria-label={"Go to PDF page "+p} aria-current={i===index?"true":undefined} onClick={()=>setIndex(i)} className={"min-h-9 min-w-9 shrink-0 rounded-md border text-xs font-medium "+(i===index?"border-signal bg-signal text-signal-foreground":"border-border bg-card hover:bg-secondary")}>{p}</button>)}</div>}
      </>}
      <Button type="button" variant="outline" className="shrink-0" onClick={onClose}><SiteText source="Back to page selection"/></Button>
    </DialogContent>
  </Dialog>;
}

export function PdfToImagesTool({type}:{type:ImageType}) {
  const localized=useToolLanguage("pdf-to-"+type);
  const t=useSiteStrings(["Image quality","Download format","All pages — ZIP and individual images","Selected pages — choose multiple","Single image — choose a page","Page","Page to convert","PDF password if needed",...QUALITY.map(q=>q.label)]);
  const [file,setFile]=useState<File|null>(null);
  const [password,setPassword]=useState("");
  const [mode,setMode]=useState<Mode>("zip");
  const [dpi,setDpi]=useState(144);
  const [count,setCount]=useState<number|undefined>();
  const [batch,setBatch]=useState(0);
  const [thumbs,setThumbs]=useState<Record<number,string>>({});
  const [previewLoading,setPreviewLoading]=useState(false);
  const [previewError,setPreviewError]=useState("");
  const [failedPages,setFailedPages]=useState<number[]>([]);
  const [selected,setSelected]=useState<Set<number>>(()=>new Set());
  const [singlePage,setSinglePage]=useState("1");
  const [range,setRange]=useState("");
  const [rangeError,setRangeError]=useState("");
  const [zoom,setZoom]=useState<PreviewSelection|null>(null);
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState<{current:number;total:number}|null>(null);
  const active=useRef(true), lock=useRef(false);
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  // Render only the visible batch, at thumbnail resolution. Never retain all
  // canvases or decode the entire document into full-resolution images.
  useEffect(()=>{
    setThumbs({});setFailedPages([]);setPreviewError("");
    if(!file){setPreviewLoading(false);return;}
    let live=true;
    let pdf:Awaited<ReturnType<typeof loadPdf>>|undefined;
    const urls:string[]=[];
    setPreviewLoading(true);
    const timer=window.setTimeout(()=>{
      void (async()=>{
        try{
          pdf=await loadPdf(file,password);
          if(!live)return;
          if(!pdf.numPages)throw new Error("Empty PDF");
          setCount(pdf.numPages);
          for(let p=batch*BATCH+1;p<=Math.min((batch+1)*BATCH,pdf.numPages);p++){
            if(!live)return;
            try{
              const page=await pdf.getPage(p);
              const size=page.getViewport({scale:1});
              const scale=Math.min(0.7,320/Math.max(size.width,size.height));
              const canvas=await renderPdfPageToCanvas(pdf,p,scale);
              let blob:Blob;
              try{blob=await canvasToBlob(canvas,"image/jpeg",0.75);}finally{canvas.width=0;canvas.height=0;}
              if(!live)return;
              const url=URL.createObjectURL(blob);urls.push(url);
              setThumbs(old=>({...old,[p]:url}));
            }catch{if(live)setFailedPages(old=>[...old,p]);}
          }
        }catch(error){
          if(live){
            const protectedPdf=error instanceof Error&&(/password/i.test(error.message)||error.name==="PasswordException");
            setPreviewError(protectedPdf?"Enter the correct PDF password to preview its pages.":"Could not read this PDF. Try another file.");
          }
        }finally{await pdf?.destroy();if(live)setPreviewLoading(false);}
      })();
    },password?350:0);
    return()=>{live=false;window.clearTimeout(timer);urls.forEach(url=>URL.revokeObjectURL(url));void pdf?.destroy();};
  },[file,password,batch]);
  const chosen=[...selected].sort((a,b)=>a-b);
  const one=Number(singlePage);
  const invalidSingle=!singlePage.trim()||!Number.isInteger(one)||one<1||(count!==undefined&&one>count);
  const totalSelected=mode==="zip"?(count??0):mode==="single"?(invalidSingle?0:1):chosen.length;
  const quality=QUALITY.find(q=>q.dpi===dpi)??QUALITY[1];
  const canConvert=!!file&&!!count&&!previewError&&!busy&&totalSelected>0;
  const batchPages=count?Array.from({length:Math.max(0,Math.min(BATCH,count-batch*BATCH))},(_,i)=>batch*BATCH+i+1):[];
  function openQualityPreview(page?:number){
    const pages=mode==="zip"?Array.from({length:count??0},(_,i)=>i+1):mode==="single"?(invalidSingle?[]:[one]):chosen;
    // A thumbnail outside the current selection can still be inspected on its own.
    // Review selected quality always contains exactly the pages to be exported.
    if(page!==undefined&&!pages.includes(page)){setZoom({pages:[page],startIndex:0});return;}
    if(pages.length)setZoom({pages,startIndex:page===undefined?0:pages.indexOf(page)});
  }
  function changeFile(next:File|null){
    if(lock.current)return;
    publishResult(null);setFile(next);setPassword("");setMode("zip");setCount(undefined);setBatch(0);setThumbs({});setSelected(new Set());setSinglePage("1");setRange("");setRangeError("");setZoom(null);setPreviewError("");
  }
  function toggle(page:number){
    if(busy)return;
    publishResult(null);
    if(mode==="single"){setSinglePage(String(page));return;}
    if(mode!=="selected"){setMode("selected");setSelected(new Set([page]));return;}
    setSelected(old=>{const next=new Set(old);if(next.has(page))next.delete(page);else next.add(page);return next;});
    setRangeError("");
  }
  function applyRange(){
    if(!count||busy)return;
    try{
      const pages=parsePageRanges(range,count).flat().map(n=>n+1);
      setSelected(new Set(pages));setMode("selected");setRangeError("");publishResult(null);
    }catch(error){setRangeError(error instanceof Error?error.message:"Enter valid page numbers.");}
  }
  async function run(){
    if(!canConvert||!file||lock.current)return;
    lock.current=true;setBusy(true);publishResult(null);const slug="pdf-to-"+type;trackToolEvent("tool_started",slug);
    setProgress({current:0,total:totalSelected});
    let pdf:Awaited<ReturnType<typeof loadPdf>>|undefined;
    try{
      pdf=await loadPdf(file,password);
      const pages=mode==="zip"?Array.from({length:pdf.numPages},(_,i)=>i+1):mode==="single"?[one]:chosen;
      if(!pages.length||pages.some(p=>!Number.isInteger(p)||p<1||p>pdf!.numPages))throw new Error("Choose valid pages to convert.");
      const direct=mode!=="zip"&&pages.length===1;
      const zip=new JSZip();
      for(let i=0;i<pages.length;i++){
        if(!active.current)return;
        const p=pages[i];
        const {blob}=await renderImage(pdf,p,type,dpi);
        if(!active.current)return;
        if(direct)downloadBlob(blob,"lazy-pdf-"+pageName(p,type),mimeFor(type));
        else zip.file(pageName(p,type),blob);
        setProgress({current:i+1,total:pages.length});
      }
      if(!direct){
        const blob=await zip.generateAsync({type:"blob",mimeType:"application/zip"});
        if(!active.current)return;
        downloadBlob(blob,"lazy-pdf-"+type+"-pages.zip","application/zip");
      }
      trackToolEvent("tool_completed",slug);toast.success(type.toUpperCase()+" pages ready.");
    }catch(error){trackToolEvent("tool_failed",slug);if(active.current)toast.error(error instanceof Error?error.message:"Conversion failed.");}
    finally{await pdf?.destroy();lock.current=false;if(active.current){setBusy(false);setProgress(null);}}
  }
  return <div className="space-y-5">
    {!file?<DropZone accept={{"application/pdf":[".pdf"]}} multiple={false} onFiles={files=>changeFile(files[0]??null)} hint="Choose a PDF, preview its pages and convert the ones you need."/>:<>
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4"><FileText className="h-9 w-9 shrink-0 text-signal"/><div className="min-w-0 flex-1"><p className="truncate font-semibold">{file.name}</p><p className="text-sm text-muted-foreground">{formatBytes(file.size)}{count!==undefined?" · "+count+" "+t("Page")+(count===1?"":"s"):""}</p></div><Button type="button" variant="ghost" size="icon" disabled={busy} onClick={()=>changeFile(null)} aria-label="Remove file"><X className="h-5 w-5"/></Button></div>
      <details className="rounded-xl border border-border bg-card px-3 py-2" open={previewError.includes("password")||undefined}><summary className="cursor-pointer text-sm font-medium"><SiteText source="Password-protected PDF?"/></summary><Input className="mt-2" type="password" autoComplete="off" aria-label={t("PDF password if needed")} placeholder={t("PDF password if needed")} disabled={busy} value={password} onChange={e=>{setPassword(e.target.value);setCount(undefined);setBatch(0);setSelected(new Set());setSinglePage("1");publishResult(null);}}/></details>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-4" aria-label="Image settings">
        <h3 className="font-display text-xl"><SiteText source="1. Choose image quality"/></h3>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("Image quality")}>{QUALITY.map(q=><label key={q.dpi} className={"flex min-h-24 cursor-pointer flex-col gap-1 rounded-xl border p-3 "+(dpi===q.dpi?"border-signal bg-signal-soft":"border-border hover:bg-secondary")}><span className="flex items-center gap-2 text-sm font-semibold"><input type="radio" name="image-quality" checked={dpi===q.dpi} disabled={busy} onChange={()=>{setDpi(q.dpi);publishResult(null);}}/><SiteText source={q.label}/></span><span className="text-xs text-muted-foreground"><SiteText source={q.description}/></span></label>)}</div>
        <p className="text-xs text-muted-foreground"><SiteText source="Large pages may use a lower resolution to protect your device. Preview an image to check its actual size and detail."/></p>
      </section>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-4" aria-label="Page selection">
        <h3 className="font-display text-xl"><SiteText source="2. Choose pages"/></h3>
        <label className="block text-sm font-medium">{t("Download format")}<select className="mt-1 block w-full rounded-lg border border-border bg-background p-2" value={mode} disabled={busy} onChange={e=>{setMode(e.target.value as Mode);publishResult(null);}}><option value="zip">{t("All pages — ZIP and individual images")}</option><option value="selected">{t("Selected pages — choose multiple")}</option><option value="single">{t("Single image — choose a page")}</option></select></label>
        {mode==="single"&&<label className="block text-sm font-medium">{t("Page to convert")}{count&&count<=500?<select className="mt-1 block w-full rounded-lg border border-border bg-background p-2" value={singlePage} disabled={busy} onChange={e=>{setSinglePage(e.target.value);publishResult(null);}}>{Array.from({length:count},(_,i)=><option key={i+1} value={i+1}>{t("Page")} {i+1} / {count}</option>)}</select>:<Input type="number" min={1} max={count} step={1} value={singlePage} disabled={busy} onChange={e=>{setSinglePage(e.target.value);publishResult(null);}}/>}</label>}
        {mode==="selected"&&<div className="space-y-2"><Label htmlFor="image-page-ranges"><SiteText source="Enter page numbers or ranges"/></Label><div className="flex gap-2"><Input id="image-page-ranges" placeholder="3, 7, 10-12" value={range} disabled={busy} onChange={e=>setRange(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();applyRange();}}}/><Button type="button" variant="outline" disabled={busy||!count||!range.trim()} onClick={applyRange}><SiteText source="Apply"/></Button></div>{rangeError&&<p role="alert" className="text-sm text-destructive">{rangeError}</p>}<div className="flex flex-wrap gap-2"><Button type="button" size="sm" variant="outline" disabled={busy||!count} onClick={()=>{setSelected(old=>new Set([...old,...batchPages]));publishResult(null);}}><SiteText source="Select visible pages"/></Button><Button type="button" size="sm" variant="ghost" disabled={busy||!selected.size} onClick={()=>{setSelected(new Set());setRange("");setRangeError("");publishResult(null);}}><SiteText source="Clear selection"/></Button></div>{chosen.length>0&&<p className="break-words text-xs text-muted-foreground"><SiteText source="Selected pages"/>: {chosen.slice(0,30).join(", ")}{chosen.length>30?" …":""}</p>}</div>}
        <p className="text-xs text-muted-foreground"><SiteText source="Tap a page to start a custom selection, or choose All pages. Use Preview to check actual output quality."/></p>
        {previewError&&<p role="alert" className="rounded-lg border border-border p-3 text-sm text-destructive"><SiteText source={previewError}/></p>}
        {previewLoading&&<p role="status" className="text-sm text-muted-foreground"><SiteText source="Loading page previews…"/></p>}
        {batchPages.length>0&&<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{batchPages.map(p=>{
          const checked=mode==="single"?one===p:mode==="selected"&&selected.has(p);
          return <div key={p} className={"min-w-0 overflow-hidden rounded-xl border "+(checked?"border-signal":"border-border")}>
            <button type="button" disabled={busy} aria-label={"Select page "+p} aria-pressed={checked} onClick={()=>toggle(p)} className="relative flex w-full flex-col items-center gap-2 bg-secondary/40 p-2 text-sm focus-visible:outline-2 focus-visible:outline-ring"><div className="grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-md bg-white">{thumbs[p]?<img src={thumbs[p]} alt={"PDF page "+p} className="h-full w-full object-contain"/>:<FileText className="h-8 w-8 text-slate-400"/>}</div>{checked&&<span className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-signal text-signal-foreground"><Check className="h-4 w-4"/></span>}<span className="font-medium">{t("Page")} {p}</span>{failedPages.includes(p)&&<span className="text-xs text-muted-foreground"><SiteText source="Thumbnail unavailable"/></span>}</button>
            <Button type="button" variant="ghost" size="sm" className="w-full rounded-none border-t border-border" disabled={busy} aria-label={"Preview page "+p} onClick={()=>openQualityPreview(p)}><Eye className="mr-1 h-4 w-4"/><SiteText source="Preview"/></Button>
          </div>;
        })}</div>}
        {count!==undefined&&count>BATCH&&<div className="flex items-center justify-between gap-2"><Button type="button" size="sm" variant="outline" disabled={busy||batch===0} onClick={()=>setBatch(b=>b-1)}><ChevronLeft className="h-4 w-4"/><SiteText source="Previous"/></Button><span className="text-xs text-muted-foreground">{batch*BATCH+1}–{Math.min((batch+1)*BATCH,count)} / {count}</span><Button type="button" size="sm" variant="outline" disabled={busy||(batch+1)*BATCH>=count} onClick={()=>setBatch(b=>b+1)}><SiteText source="Next"/><ChevronRight className="h-4 w-4"/></Button></div>}
      </section>
      <section className="space-y-3 rounded-2xl border border-border bg-card p-4" aria-label="Conversion summary"><h3 className="font-display text-xl"><SiteText source="3. Review and convert"/></h3><div className="flex flex-wrap items-center gap-2 text-sm"><span className="rounded-full bg-secondary px-3 py-1">{totalSelected} <SiteText source="Pages selected"/></span><span className="rounded-full bg-secondary px-3 py-1"><SiteText source={quality.label}/></span><span className="rounded-full bg-secondary px-3 py-1">{type.toUpperCase()} {mode==="zip"||totalSelected>1?"· ZIP":""}</span></div>
      <Button type="button" variant="outline" className="w-full" disabled={!canConvert} onClick={()=>openQualityPreview()}><Eye className="mr-2 h-4 w-4"/><SiteText source="Preview selected quality"/></Button>
      {progress&&<ToolProgressBar current={progress.current} total={progress.total} label="Rendering pages"/>}
      <Button variant="action" size="xl" className="w-full" onClick={()=>void run()} disabled={!canConvert}>{busy&&<Loader2 className="mr-2 h-4 w-4 animate-spin"/>}{busy&&localized.processing?localized.processing:localized.action??("Convert to "+type.toUpperCase())}</Button><p className="text-xs text-muted-foreground"><SiteText source="Review each converted image before downloading it individually or as a ZIP."/></p></section>
      {zoom!==null&&<QualityPreview file={file} password={password} type={type} dpi={dpi} selection={zoom} onClose={()=>setZoom(null)}/>}
    </>}
  </div>;
}

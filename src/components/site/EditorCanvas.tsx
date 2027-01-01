import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/lib/utils";
import type { AnyElement } from "@/lib/pdf-annotations";
import { AnnotationLayer } from "./AnnotationLayer";
import type { EditorPage, Phase, Tool } from "./editor-types";

type PdfPage = {
  rotate?: number;
  userUnit?: number;
  getViewport: (o: { scale: number; rotation?: number }) => { width: number; height: number };
  render: (o: { canvas: HTMLCanvasElement; canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }) => { promise: Promise<void>; cancel: () => void };
};
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage> };

type DrawStroke = { color: string; width: number };
type HighlightSettings = { color: string; opacity: number };
type ShapeDefaults = { stroke: string; strokeWidth: number; fill: string | null; dash: "solid" | "dashed" | "dotted" };

type Props = {
  pdf: PdfDoc | null;
  pages: EditorPage[];
  zoom: number;
  fitMode: "width" | "page" | "custom";
  current: number;
  onCurrentChange: (n: number) => void;
  phase: Phase;
  onToggleSelect: (i: number) => void;
  selectionMode: boolean;
  elements: AnyElement[];
  activeTool: Tool;
  selectedIds: Set<string>;
  onSetSelectedIds: (ids: Set<string>) => void;
  onAddElement: (el: AnyElement) => void;
  onAddElementKeepTool: (el: AnyElement) => void;
  onAddTextAt: (pageId: string, x: number, y: number) => void;
  onBeginTextEdit: (id: string) => void;
  onFinishTextEdit: (id: string, text: string, cancel?: boolean) => void;
  editingTextId: string | null;
  onUpdateElement: (id: string, patch: Partial<AnyElement>) => void;
  onUpdateElements: (ids: Set<string>, patchFn: (e: AnyElement) => Partial<AnyElement>) => void;
  onDuplicateElements: (ids: Set<string>) => void;
  onReplaceElements: (toRemove: string[], toAdd: AnyElement[]) => void;
  onSelectionRectChange: (rect: DOMRect | null) => void;
  onZoomChange: (zoom: number) => void;
  onFitWidth: () => void;
  onFitPage: () => void;
  panStateRef: MutableRefObject<{ startX: number; startY: number; scrollLeft: number; scrollTop: number; el: HTMLElement } | null>;
  drawStroke: DrawStroke;
  eraserSize: number;
  highlightSettings: HighlightSettings;
  shapeDefaults: ShapeDefaults;
};

export function EditorCanvas(props: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerSize, setContainerSize] = useState({ w: 800, h: 600 });
  const [visible, setVisible] = useState<Set<number>>(new Set([0]));
  const elementsByPage = useMemo(() => {
    const grouped = new Map<string, AnyElement[]>();
    for (const el of props.elements) { const list = grouped.get(el.pageId); if (list) list.push(el); else grouped.set(el.pageId, [el]); }
    return grouped;
  }, [props.elements]);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setContainerSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setContainerSize({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const baseScale = useMemo(() => {
    return props.fitMode === "custom" ? props.zoom : 1;
  }, [props.pdf, props.fitMode, props.zoom]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-page-index]")) as HTMLElement[];
    const io = new IntersectionObserver((entries) => {
      setVisible((prev) => {
        const next = new Set(prev);
        entries.forEach((entry) => {
          const idx = Number.parseInt((entry.target as Element).getAttribute("data-page-index") || "-1", 10);
          if (idx < 0) return;
          if (entry.isIntersecting) next.add(idx); else next.delete(idx);
        });
        return next;
      });
    }, { root: el, rootMargin: "50% 0px", threshold: 0 });
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, [props.pages.length, props.onCurrentChange]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const bounds = el.getBoundingClientRect();
        let best = -1, largest = 0;
        for (const node of el.querySelectorAll<HTMLElement>("[data-page-index]")) {
          const rect = node.getBoundingClientRect();
          const height = Math.max(0, Math.min(rect.bottom, bounds.bottom) - Math.max(rect.top, bounds.top));
          if (height > largest) { largest = height; best = Number(node.dataset.pageIndex); }
        }
        if (best >= 0) props.onCurrentChange(best);
      });
    };
    el.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    update();
    return () => { el.removeEventListener("scroll", update); observer.disconnect(); cancelAnimationFrame(frame); };
  }, [props.pages, props.onCurrentChange, props.zoom, props.fitMode]);

  function onContainerPointerDown(e: ReactPointerEvent) {
    if (props.activeTool !== "hand" || e.pointerType === "touch" || (e.target as Element).closest("button")) return;
    const el = containerRef.current;
    if (!el) return;
    props.panStateRef.current = { startX: e.clientX, startY: e.clientY, scrollLeft: el.scrollLeft, scrollTop: el.scrollTop, el };
    const onMove = (event: PointerEvent) => {
      const state = props.panStateRef.current;
      if (!state) return;
      state.el.scrollLeft = state.scrollLeft - (event.clientX - state.startX);
      state.el.scrollTop = state.scrollTop - (event.clientY - state.startY);
    };
    const cleanup = () => {
      props.panStateRef.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
  }

  // When leaving a fit mode, zoom relative to the current page's actual
  // scale, not an unrelated 100% baseline.
  function adjustZoom(delta: number) {
    let zoom = props.zoom;
    if (props.fitMode !== "custom") {
      const page = containerRef.current?.querySelector<HTMLElement>(`[data-page-index="${props.current}"] [data-annotation-layer="true"]`);
      if (page) {
        const scale = Number(page.dataset.scale);
        const rotation = Number(page.dataset.rotation);
        const width = Number(rotation === 90 || rotation === 270 ? page.dataset.pageHeight : page.dataset.pageWidth);
        const pad = containerSize.w >= 640 ? 48 : 24;
        const baseline = Math.min(1, Math.max(1, containerSize.w - pad) / width);
        if (Number.isFinite(scale) && Number.isFinite(baseline) && baseline > 0) zoom = scale / baseline;
      }
    }
    props.onZoomChange(Math.max(0.1, Math.min(3, +(zoom + delta).toFixed(2))));
  }

  return (
    <div ref={containerRef} data-editor-scroll-host onPointerDown={onContainerPointerDown} className="relative h-full w-full overflow-auto bg-[#f4f5f7] dark:bg-slate-950" style={{ cursor: props.activeTool === "hand" ? "grab" : undefined }}>
      <div className="flex min-h-full min-w-full w-max flex-col items-center gap-4 px-3 py-4 pb-28 sm:gap-8 sm:px-6 sm:py-8">
        {props.pages.map((page, index) => (
          <PagePane
            key={page.id}
            index={index}
            page={page}
            pdf={props.pdf!}
            visible={visible.has(index)}
            containerWidth={containerSize.w}
            containerHeight={containerSize.h}
            fitMode={props.fitMode}
            baseScale={baseScale}
            selectionMode={props.selectionMode}
            onToggleSelect={() => props.onToggleSelect(index)}
            elements={elementsByPage.get(page.id) ?? []}
            activeTool={props.activeTool}
            selectedIds={props.selectedIds}
            onSetSelectedIds={props.onSetSelectedIds}
            onAddElement={props.onAddElement}
            onAddElementKeepTool={props.onAddElementKeepTool}
            onAddTextAt={props.onAddTextAt}
            onBeginTextEdit={props.onBeginTextEdit}
            onFinishTextEdit={props.onFinishTextEdit}
            editingTextId={props.editingTextId}
            onUpdateElement={props.onUpdateElement}
            onUpdateElements={props.onUpdateElements}
            onDuplicateElements={props.onDuplicateElements}
            onReplaceElements={props.onReplaceElements}
            onSelectionRectChange={props.onSelectionRectChange}
            drawStroke={props.drawStroke}
            eraserSize={props.eraserSize}
            highlightSettings={props.highlightSettings}
            shapeDefaults={props.shapeDefaults}
          />
        ))}
      </div>
      <div className="pointer-events-none fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] right-2 sm:bottom-5 sm:right-5 z-30 flex items-center gap-1 rounded-2xl border border-slate-200 bg-white/95 p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-900/95">
        <button type="button" aria-label="Zoom out" onClick={() => adjustZoom(-0.1)} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-xl text-sm text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">−</button>
        <button type="button" aria-label="Fit page" aria-pressed={props.fitMode === "page"} onClick={props.onFitPage} className={cn("pointer-events-auto min-h-11 rounded-lg px-2 py-2 text-xs font-medium", props.fitMode === "page" ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white" : "text-slate-500")}>Page</button>
        <button type="button" aria-label="Fit width" aria-pressed={props.fitMode === "width"} onClick={props.onFitWidth} className={cn("pointer-events-auto min-h-11 rounded-lg px-2 py-2 text-xs font-medium", props.fitMode === "width" ? "bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white" : "text-slate-500")}>Width</button>
        {props.fitMode === "custom" && <span title="Zoom relative to normal size, or screen width on narrow displays" className="px-1 text-xs tabular-nums text-slate-500">{Math.round(props.zoom * 100)}%</span>}
        <button type="button" aria-label="Zoom in" onClick={() => adjustZoom(0.1)} className="pointer-events-auto grid h-11 w-11 place-items-center rounded-xl text-sm text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">+</button>
      </div>
    </div>
  );
}

function PagePane(props: {
  index: number;
  page: EditorPage;
  pdf: PdfDoc;
  visible: boolean;
  containerWidth: number;
  containerHeight: number;
  fitMode: "width" | "page" | "custom";
  baseScale: number;
  selectionMode: boolean;
  onToggleSelect: () => void;
  elements: AnyElement[];
  activeTool: Tool;
  selectedIds: Set<string>;
  onSetSelectedIds: (ids: Set<string>) => void;
  onAddElement: (el: AnyElement) => void;
  onAddElementKeepTool: (el: AnyElement) => void;
  onAddTextAt: (pageId: string, x: number, y: number) => void;
  onBeginTextEdit: (id: string) => void;
  onFinishTextEdit: (id: string, text: string, cancel?: boolean) => void;
  editingTextId: string | null;
  onUpdateElement: (id: string, patch: Partial<AnyElement>) => void;
  onUpdateElements: (ids: Set<string>, patchFn: (e: AnyElement) => Partial<AnyElement>) => void;
  onDuplicateElements: (ids: Set<string>) => void;
  onReplaceElements: (toRemove: string[], toAdd: AnyElement[]) => void;
  onSelectionRectChange: (rect: DOMRect | null) => void;
  drawStroke: DrawStroke;
  eraserSize: number;
  highlightSettings: HighlightSettings;
  shapeDefaults: ShapeDefaults;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [rendered, setRendered] = useState(false);
  const [sourceRotation, setSourceRotation] = useState(0);

  useEffect(() => {
    let cancelled = false;
    if (props.page.isBlank) {
      setSourceRotation(0);
      setDims(props.page.rotation % 180 ? { w: 842, h: 595 } : { w: 595, h: 842 });
      setRendered(true);
      return () => { cancelled = true; };
    }
    void (async () => {
      try {
        const page = await props.pdf.getPage(props.page.originalIndex + 1);
        const original = page.rotate ?? 0;
        const viewport = page.getViewport({ scale: 1 / (page.userUnit ?? 1), rotation: (original + props.page.rotation + 360) % 360 });
        if (!cancelled) { setSourceRotation(original); setDims({ w: viewport.width, h: viewport.height }); }
      } catch { /* render failure is handled by the page state */ }
    })();
    return () => { cancelled = true; };
  }, [props.pdf, props.page.originalIndex, props.page.rotation, props.page.isBlank]);

  const scale = useMemo(() => {
    if (!dims) return 1;
    const pad = props.containerWidth >= 640 ? 48 : 24;
    const widthFit = Math.min(1.5, Math.max(1, props.containerWidth - pad) / dims.w);
    if (props.fitMode === "custom") return Math.min(1, widthFit) * props.baseScale;
    if (props.fitMode === "width") return widthFit;
    return Math.min(widthFit, Math.max(1, props.containerHeight - 64) / dims.h);
  }, [dims, props.fitMode, props.baseScale, props.containerWidth, props.containerHeight]);

  const displayW = dims ? dims.w * scale : Math.max(1, Math.min(600, props.containerWidth - 48));
  const displayH = dims ? dims.h * scale : displayW * 1.414;

  const [renderError, setRenderError] = useState(false);
  useEffect(() => {
    if (!props.visible || !dims || props.page.isBlank) {
      const canvas = canvasRef.current;
      if (canvas) { canvas.width = 0; canvas.height = 0; }
      if (!props.page.isBlank) setRendered(false);
      return;
    }
    let cancelled = false;
    let task: ReturnType<PdfPage["render"]> | undefined;
    setRenderError(false);
    setRendered(false);
    void (async () => {
      try {
        const page = await props.pdf.getPage(props.page.originalIndex + 1);
        if (cancelled) return;
        const dpr = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
        const rasterScale = Math.min(scale * dpr, 4096 / Math.max(dims.w, dims.h), Math.sqrt(8_000_000 / (dims.w * dims.h)));
        const viewport = page.getViewport({ scale: rasterScale / (page.userUnit ?? 1), rotation: ((page.rotate ?? 0) + props.page.rotation + 360) % 360 });
        // Each render owns a separate canvas, avoiding concurrent PDF.js draws.
        const scratch = document.createElement("canvas");
        scratch.width = Math.ceil(viewport.width);
        scratch.height = Math.ceil(viewport.height);
        try {
          const ctx = scratch.getContext("2d", { alpha: false });
          if (!ctx) throw new Error("Canvas unavailable");
          task = page.render({ canvas: scratch, canvasContext: ctx, viewport });
          await task.promise;
          if (cancelled) return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          canvas.width = scratch.width;
          canvas.height = scratch.height;
          const target = canvas.getContext("2d");
          if (!target) throw new Error("Canvas unavailable");
          target.drawImage(scratch, 0, 0);
          setRendered(true);
        } finally { scratch.width = 0; scratch.height = 0; }
      } catch { if (!cancelled) setRenderError(true); }
    })();
    return () => { cancelled = true; task?.cancel(); };
  }, [props.visible, dims, scale, props.pdf, props.page.originalIndex, props.page.rotation]);

  const rotation = ((Math.round(sourceRotation + props.page.rotation) % 360) + 360) % 360 as 0 | 90 | 180 | 270;
  const unrotatedPageWidth = rotation === 90 || rotation === 270 ? (dims?.h ?? 842) : (dims?.w ?? 595);
  const unrotatedPageHeight = rotation === 90 || rotation === 270 ? (dims?.w ?? 595) : (dims?.h ?? 842);

  return (
    <div
      id={`pdf-page-${props.index}`}
      data-page-index={props.index}
      className={cn(
        "group relative shrink-0 overflow-hidden bg-white shadow-[0_8px_30px_rgba(15,23,42,0.08)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.28)]",
        props.selectionMode && "cursor-pointer",
        props.selectionMode && props.page.selected && "ring-2 ring-signal",
      )}
      style={{ width: displayW, height: displayH }}
      onClick={props.selectionMode ? props.onToggleSelect : undefined}
    >
      <canvas ref={canvasRef} className="block h-full w-full bg-white" />
      {!rendered && !props.page.isBlank && <div className="absolute inset-0 grid animate-pulse place-items-center bg-slate-50 text-xs text-slate-400 dark:bg-slate-900 dark:text-slate-500">{renderError ? "Page preview unavailable. Try changing zoom or reopening the file." : "Rendering…"}</div>}
      {dims && (
        <AnnotationLayer
          pageId={props.page.id}
          scale={scale}
          elements={props.elements}
          activeTool={props.activeTool}
          selectedIds={props.selectedIds}
          onSetSelectedIds={props.onSetSelectedIds}
          onAddElement={props.onAddElement}
          onAddElementKeepTool={props.onAddElementKeepTool}
          onAddTextAt={props.onAddTextAt}
          onBeginTextEdit={props.onBeginTextEdit}
          onFinishTextEdit={props.onFinishTextEdit}
          editingTextId={props.editingTextId}
          onUpdateElement={props.onUpdateElement}
          onUpdateElements={props.onUpdateElements}
          onDuplicateElements={props.onDuplicateElements}
          onReplaceElements={props.onReplaceElements}
          onSelectionRectChange={props.onSelectionRectChange}
          interactive={props.activeTool !== "hand"}
          drawStroke={props.drawStroke}
          eraserSize={props.eraserSize}
          highlightSettings={props.highlightSettings}
          shapeDefaults={props.shapeDefaults}
          pageRotation={rotation}
          unrotatedPageWidth={unrotatedPageWidth}
          unrotatedPageHeight={unrotatedPageHeight}
        />
      )}
    </div>
  );
}

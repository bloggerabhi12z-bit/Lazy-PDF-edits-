import { loadPdf, renderPdfPageToCanvas } from "./pdf-render";
import type { OcrLanguage, createPdfOcrWorker } from "./pdf-ocr";

export type LayoutCell = {text:string;x:number;end:number;size:number;font:string};
export type LayoutRow = {y:number;cells:LayoutCell[]};
export type LayoutPage = {width:number;height:number;rows:LayoutRow[]};
export type Grid = {columns:number[];rows:string[][]};
type PositionedText = LayoutCell & { y: number; rtl?: boolean };

type ScanOptions = {
  language: OcrLanguage;
  includeEnglish: boolean;
  signal?: AbortSignal;
  onScan?: (pageNumber: number, pageCount: number) => void;
};

function groupRows(items: PositionedText[], recognized: boolean): LayoutRow[] {
  items.sort((a, b) => a.y - b.y || a.x - b.x);
  const bands: { y: number; size: number; items: PositionedText[] }[] = [];
  for (const item of items) {
    const last = bands.at(-1);
    if (last && Math.abs(item.y - last.y) <= Math.max(2, Math.min(last.size, item.size) * 0.4)) {
      last.items.push(item);
    } else {
      bands.push({ y: item.y, size: item.size, items: [item] });
    }
  }
  return bands.map(band => {
    const cells: LayoutCell[] = [];
    for (const item of band.items.sort((a, b) => a.x - b.x)) {
      const last = cells.at(-1);
      const gap = last ? item.x - last.end : Infinity;
      if (last && gap <= Math.max(5, Math.min(last.size, item.size) * 0.85)) {
        const separate = recognized || gap > Math.max(0.8, item.size * 0.12);
        const space = separate && !/\s$/.test(last.text) && !/^\s/.test(item.text) ? " " : "";
        last.text = item.rtl ? item.text + space + last.text : last.text + space + item.text;
        last.end = Math.max(last.end, item.end);
      } else {
        cells.push({ text: item.text.trim(), x: item.x, end: item.end, size: item.size, font: item.font });
      }
    }
    return { y: band.y, cells };
  });
}

export async function readPdfLayout(file: File, scan?: ScanOptions): Promise<LayoutPage[]> {
  const pdf = await loadPdf(file);
  let worker: Awaited<ReturnType<typeof createPdfOcrWorker>> | undefined;
  try {
    const pages: LayoutPage[] = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      scan?.signal?.throwIfAborted();
      const page = await pdf.getPage(n);
      const vp = page.getViewport({ scale: 1 }) as ReturnType<typeof page.getViewport> & { transform?: number[] };
      const data = await page.getTextContent();
      const items = data.items.flatMap(item => {
        const t = item.transform;
        if (!item.str?.trim() || !t || t.length < 6) return [];
        const v = vp.transform ?? [1, 0, 0, -1, 0, vp.height];
        const x = v[0] * t[4] + v[2] * t[5] + v[4];
        const y = v[1] * t[4] + v[3] * t[5] + v[5];
        return [{ text: item.str, x, y, end: x + Math.max(0, item.width ?? 0),
          size: Math.max(1, Math.hypot(t[2], t[3])), font: (item as { fontName?: string }).fontName ?? "" }];
      }).filter(item => Number.isFinite(item.x) && Number.isFinite(item.y));
      if (scan && !items.length) {
        scan.onScan?.(n, pdf.numPages);
        if (!worker) {
          const ocr = await import("./pdf-ocr");
          worker = await ocr.createPdfOcrWorker(scan.language, scan.includeEnglish);
        }
        scan.signal?.throwIfAborted();
        const canvas = await renderPdfPageToCanvas(pdf, n, 3);
        try {
          await worker.setParameters({ user_defined_dpi: String(Math.max(70, Math.round(canvas.width / vp.width * 72))) });
          const { data: recognized } = await worker.recognize(canvas, {}, { blocks: true });
          scan.signal?.throwIfAborted();
          const xScale = vp.width / canvas.width;
          const yScale = vp.height / canvas.height;
          const words: PositionedText[] = [];
          for (const block of recognized.blocks ?? []) for (const paragraph of block.paragraphs) {
            for (const line of paragraph.lines) for (const word of line.words) {
              if (!word.text.trim()) continue;
              words.push({
                text: word.text,
                x: word.bbox.x0 * xScale,
                end: word.bbox.x1 * xScale,
                y: (line.baseline?.y0 ?? line.bbox.y1) * yScale,
                size: Math.max(1, (word.bbox.y1 - word.bbox.y0) * yScale),
                font: word.font_name,
                rtl: paragraph.is_ltr === false,
              });
            }
          }
          pages.push({ width: vp.width, height: vp.height, rows: groupRows(words, true) });
        } finally {
          canvas.width = 0;
          canvas.height = 0;
        }
      } else {
        pages.push({ width: vp.width, height: vp.height, rows: groupRows(items, false) });
      }
    }
    if (!pages.length) throw new Error("PDF has no pages.");
    return pages;
  } finally {
    await worker?.terminate().catch(() => {});
    await pdf.destroy();
  }
}
// Column anchors cluster left-aligned entries. Right-aligned numbers can
// match a recurring right edge. Unmatched entries get their own column.
export function inferGrid(rows:LayoutRow[]):Grid{
  const anchors:{x:number;end:number;count:number}[]=[];
  function find(c:LayoutCell){return anchors.find(a=>Math.abs(a.x-c.x)<=5||(/^[+-]?[\d,.()%₹$€£\s]+$/.test(c.text)&&Math.abs(a.end-c.end)<=4));}
  for(const row of rows)for(const c of row.cells){
    const a=find(c);
    if(a)a.count++;
    else anchors.push({x:c.x,end:c.end,count:1});
  }
  anchors.sort((a,b)=>a.x-b.x);
  if(anchors.length>256)throw new Error("Too many inferred columns. Split the PDF into simpler sections first.");
  return {columns:anchors.map(a=>a.x),rows:rows.map(row=>{
    const cells=anchors.map(()=>"");
    for(const c of row.cells){const a=find(c);const i=a?anchors.indexOf(a):0;cells[i]+=(cells[i]?" ":"")+c.text;}
    return cells;
  })};
}
// Only group consecutive rows with comparable column locations; don't
// turn every paragraph or multi-column page into a table automatically.
export function tableGroups(rows:LayoutRow[]):{rows:LayoutRow[];table:boolean}[]{
  const groups:{rows:LayoutRow[];table:boolean}[]=[];
  for(let i=0;i<rows.length;){
    const first=rows[i];let j=i+1;
    if(first.cells.length>=2)while(j<rows.length&&rows[j].cells.length===first.cells.length&&rows[j].cells.every((c,k)=>Math.abs(c.x-first.cells[k].x)<=8||Math.abs(c.end-first.cells[k].end)<=5)&&rows[j].y-rows[j-1].y<Math.max(32,first.cells[0].size*3))j++;
    const table=j-i>=2;
    groups.push({rows:rows.slice(i,table?j:i+1),table});i=table?j:i+1;
  }
  return groups;
}

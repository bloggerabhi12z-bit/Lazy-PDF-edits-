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
        const ocr = await import("./pdf-ocr");
        if (!worker) {
          worker = await ocr.createPdfOcrWorker(scan.language, scan.includeEnglish);
        }
        scan.signal?.throwIfAborted();
        const canvas = await renderPdfPageToCanvas(pdf, n, 3);
        try {
          const { data: recognized, width, height } = await ocr.recognizeOfficeScan(worker, canvas, vp.width, scan.signal);
          const xScale = vp.width / width;
          const yScale = vp.height / height;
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
function isNumericText(text: string) {
  return /\d/.test(text) && /^[+-]?[\d,.()%₹$€£\s]+$/.test(text);
}

export function inferGrid(rows: LayoutRow[]): Grid {
  const anchors: LayoutCell[] = [];
  const alignedRows = tableGroups(rows).flatMap(group => group.rows);
  function findColumn(cell: LayoutCell) {
    const leftMatch = anchors.findIndex(anchor => Math.abs(anchor.x - cell.x) <= 5);
    if (leftMatch >= 0 || !isNumericText(cell.text)) return leftMatch;
    return anchors.findIndex(anchor => Math.abs(anchor.end - cell.end) <= 4);
  }
  for (const row of alignedRows) {
    for (const cell of row.cells) {
      if (cell.text && findColumn(cell) < 0) anchors.push(cell);
    }
  }
  anchors.sort((a, b) => a.x - b.x);
  if (anchors.length > 256) throw new Error("Too many inferred columns. Split the PDF into simpler sections first.");
  return {
    columns: anchors.map(anchor => anchor.x),
    rows: alignedRows.map(row => {
      const cells = anchors.map(() => "");
      for (const cell of row.cells) {
        if (!cell.text) continue;
        const column = findColumn(cell);
        cells[column] = cells[column] ? cells[column] + " " + cell.text : cell.text;
      }
      return cells;
    }),
  };
}

function columnDistance(first: LayoutCell, next: LayoutCell) {
  const left = Math.abs(first.x - next.x) / 8;
  const right = Math.abs(first.end - next.end) / 5;
  return Math.min(left, right);
}

function alignTableRow(row: LayoutRow, heading: LayoutCell[], lastFull: LayoutCell[]): LayoutRow | undefined {
  const { cells } = row;
  if (cells.length < 2 || cells.length > heading.length) return undefined;
  const aligned = heading.map(cell => ({ ...cell, text: "" }));
  if (cells.length === heading.length) {
    let matched = 0;
    for (const [index, cell] of cells.entries()) {
      const column = heading[index];
      const distance = Math.min(columnDistance(column, cell), columnDistance(lastFull[index], cell));
      if (distance <= 1) matched++;
      else if (!isNumericText(cell.text) || Math.abs(cell.x - column.x) > Math.min(28, column.size * 2.5)) return undefined;
      aligned[index] = { ...cell, x: column.x, end: column.end };
    }
    // A right-aligned value can have a small offset from its header.
    // Require matching edges in at least half of the row to identify the table.
    return matched * 2 >= cells.length ? { y: row.y, cells: aligned } : undefined;
  }

  let nextColumn = 0;
  for (const cell of cells) {
    let best = -1;
    let bestDistance = Infinity;
    for (let index = nextColumn; index < heading.length; index++) {
      const distance = Math.min(columnDistance(heading[index], cell), columnDistance(lastFull[index], cell));
      if (distance > 1 || distance >= bestDistance) continue;
      best = index;
      bestDistance = distance;
    }
    if (best < 0) return undefined;
    aligned[best] = { ...cell, x: heading[best].x, end: heading[best].end };
    nextColumn = best + 1;
  }
  return { y: row.y, cells: aligned };
}

export function tableGroups(rows: LayoutRow[]): { rows: LayoutRow[]; table: boolean }[] {
  const groups: { rows: LayoutRow[]; table: boolean }[] = [];
  for (let index = 0; index < rows.length;) {
    const first = rows[index];
    const group = [first];
    if (first.cells.length >= 2) {
      let lastFull = first.cells;
      const maxGap = Math.max(32, first.cells[0].size * 3);
      for (let next = index + 1; next < rows.length && rows[next].y - rows[next - 1].y < maxGap; next++) {
        const candidate = rows[next];
        if (group.length === 1 && candidate.cells.length < first.cells.length) {
          // A row with omitted values can appear directly below the header.
          // Confirm the column positions with a complete row in the same table.
          let complete = next;
          while (complete < rows.length && rows[complete].cells.length >= 2 &&
            rows[complete].cells.length < first.cells.length &&
            rows[complete].y - rows[complete - 1].y < maxGap) complete++;
          const reference = rows[complete];
          if (!reference || reference.cells.length !== first.cells.length ||
            reference.y - rows[complete - 1].y >= maxGap || !alignTableRow(reference, first.cells, first.cells)) break;
          lastFull = reference.cells;
        }
        const aligned = alignTableRow(candidate, first.cells, lastFull);
        if (!aligned) break;
        group.push(aligned);
        if (candidate.cells.length === first.cells.length) lastFull = candidate.cells;
      }
    }
    groups.push({ rows: group, table: group.length > 1 });
    index += group.length;
  }
  return groups;
}

function findRightColumn(page: LayoutPage) {
  const starts = page.rows.flatMap(row => row.cells)
    .filter(cell => cell.x >= page.width * 0.3 && cell.x <= page.width * 0.76 && !isNumericText(cell.text))
    .map(cell => cell.x)
    .sort((a, b) => a - b);
  let rightStart: number | undefined;
  let mostMatches = 2;
  for (let index = 0; index < starts.length;) {
    const start = starts[index];
    let end = index + 1;
    while (end < starts.length && starts[end] - start <= 6) end++;
    if (end - index > mostMatches) {
      rightStart = start;
      mostMatches = end - index;
    }
    index = end;
  }
  return rightStart;
}

export function wordReadingGroups(page: LayoutPage): ReturnType<typeof tableGroups> {
  const rightStart = findRightColumn(page);
  if (rightStart === undefined) return tableGroups(page.rows);
  const boundary = rightStart - 6;
  const sections: LayoutRow[][] = [];
  let uninterrupted: LayoutRow[] = [];
  let block: LayoutRow[] = [];
  function flush() {
    if (!block.length) return;
    const left: LayoutRow[] = [];
    const right: LayoutRow[] = [];
    const leftOnly: number[] = [];
    const rightOnly: number[] = [];
    for (const row of block) {
      const leftCells = row.cells.filter(cell => cell.x < boundary);
      const rightCells = row.cells.filter(cell => cell.x >= boundary);
      if (leftCells.length) left.push({ y: row.y, cells: leftCells });
      if (rightCells.length) right.push({ y: row.y, cells: rightCells });
      if (leftCells.length && !rightCells.length) leftOnly.push(row.y);
      if (rightCells.length && !leftCells.length) rightOnly.push(row.y);
    }
    // Staggered text lines across both sides distinguish separate text columns
    // from most tables. Keep the existing row order when the evidence is mixed.
    const hasIndependentLines = (baselines: number[], opposite: LayoutRow[]) =>
      opposite.length >= 3 && baselines.filter(y => y >= opposite[0].y && y <= opposite.at(-1)!.y).length >= 2;
    const hasTableValues = block.some(row => row.cells.some(cell => isNumericText(cell.text)));
    const hasRightToLeftText = block.some(row => row.cells.some(cell => /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(cell.text)));
    if (!hasTableValues && !hasRightToLeftText &&
      hasIndependentLines(leftOnly, right) && hasIndependentLines(rightOnly, left)) {
      if (uninterrupted.length) sections.push(uninterrupted);
      sections.push(left, right);
      uninterrupted = [];
    } else {
      uninterrupted.push(...block);
    }
    block = [];
  }
  for (const row of page.rows) {
    const previous = block.at(-1);
    const crossesGutter = row.cells.some(cell => cell.x < boundary && cell.end > rightStart - 14);
    if ((previous && row.y - previous.y > 48) || crossesGutter) flush();
    if (crossesGutter) uninterrupted.push(row);
    else block.push(row);
  }
  flush();
  if (uninterrupted.length) sections.push(uninterrupted);
  return sections.flatMap(tableGroups);
}

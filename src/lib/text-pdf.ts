import { marked, type Token, type Tokens } from "marked";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

type TextPdfSection = {
  heading: string;
  body: string;
  headingSize?: number;
  indent?: number;
  marker?: string;
  code?: boolean;
};

function safeText(value: string) {
  // Do not silently replace Indian-language or other non-ASCII characters.
  // Standard-font encoding is checked explicitly before drawing.
  return value.replace(/\t/g,"    ");
}

function wrapText(text: string, fits: (line: string) => boolean) {
  const words = safeText(text).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? line + " " + word : word;
    if (fits(candidate)) {
      line = candidate;
      continue;
    }
    if (line) lines.push(line);
    line = "";
    for (const char of word) {
      if (line && !fits(line + char)) {
        lines.push(line);
        line = "";
      }
      line += char;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export async function createTextPdf(
  title: string,
  sections: TextPdfSection[],
) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const monospace = sections.some((section) => section.code) ? await doc.embedFont(StandardFonts.Courier) : font;
  const pageWidth = 612;
  const pageHeight = 792;
  const margin = 54;
  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const newPage = () => {
    page = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };
  const drawLine = (line: string, size = 10, face = font, x = margin) => {
    if (y < margin) newPage();
    try { face.encodeText(safeText(line)); } catch {
      throw new Error("This text contains characters unsupported by the current PDF font. Use a Unicode-capable document editor to avoid losing text.");
    }
    page.drawText(safeText(line), { x, y, size, font: face, color: rgb(0.12, 0.13, 0.14) });
    y -= size + 5;
  };
  const wrap = (text: string, face = font, size = 10, x = margin) => {
    try {
      return wrapText(text, (line) => face.widthOfTextAtSize(line, size) <= pageWidth - margin - x);
    } catch {
      throw new Error("This text contains characters unsupported by the current PDF font. Use a Unicode-capable document editor to avoid losing text.");
    }
  };

  if (title) {
    drawLine(title, 18, bold);
    y -= 12;
  }
  for (const section of sections) {
    const x = margin + Math.min(section.indent ?? 0, pageWidth / 3);
    if (section.heading) {
      const headingSize = section.headingSize ?? 13;
      if (y - headingSize - 20 < margin) newPage();
      for (const line of wrap(section.heading, bold, headingSize, x)) drawLine(line, headingSize, bold, x);
      y -= 2;
    }
    const face = section.code ? monospace : font;
    const marker = section.marker ?? "";
    const markedX = marker ? x + face.widthOfTextAtSize(marker, 10) : x;
    const paragraphs = section.code ? section.body.split("\n") : section.body.split(/\n{2,}/);
    let firstLine = true;
    for (const paragraph of paragraphs) {
      if (section.code) {
        const source = safeText(paragraph);
        const charWidth = face.widthOfTextAtSize("M", 10);
        const maxChars = Math.max(1, Math.floor((pageWidth - margin - markedX) / charWidth));
        for (let start = 0; start < Math.max(1, source.length); start += maxChars) {
          drawLine(source.slice(start, start + maxChars), 10, face, markedX);
        }
      } else {
        for (const line of wrap(paragraph, face, 10, markedX)) {
          drawLine(firstLine ? marker + line : line, 10, face, firstLine ? x : markedX);
          firstLine = false;
        }
      }
      if (paragraph && !section.code) y -= 4;
    }
    y -= 6;
  }
  return doc.save();
}

export function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|section|article|h\d|li)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+/g, "\n")
    .trim();
}
export function createMarkdownPdf(markdown: string) {
  const sections: TextPdfSection[] = [];
  const headingSizes = [18, 15, 13, 12, 11, 10];
  const inline = (text: string) => stripHtml(marked.parseInline(text, { async: false }));

  function appendTokens(tokens: Token[], indent = 0, marker?: string) {
    let firstMarker = marker;
    const add = (section: TextPdfSection) => {
      sections.push({ ...section, indent, marker: firstMarker });
      firstMarker = undefined;
    };
    for (const token of tokens) {
      switch (token.type) {
        case "heading": {
          const heading = token as Tokens.Heading;
          const label = inline(heading.text);
          if (label) add({ heading: (firstMarker ?? "") + label, body: "", headingSize: headingSizes[heading.depth - 1] });
          break;
        }
        case "list": {
          const list = token as Tokens.List;
          const start = typeof list.start === "number" ? list.start : 1;
          for (const [index, item] of list.items.entries()) {
            const itemMarker = list.ordered ? String(start + index) + ". " : "• ";
            const taskMarker = item.task ? (item.checked ? "[x] " : "[ ] ") : "";
            appendTokens(item.tokens, indent + 14, itemMarker + taskMarker);
          }
          break;
        }
        case "blockquote":
          appendTokens((token as Tokens.Blockquote).tokens, indent + 14, firstMarker);
          firstMarker = undefined;
          break;
        case "code":
          add({ heading: "", body: (token as Tokens.Code).text, code: true });
          break;
        case "table": {
          const table = token as Tokens.Table;
          const rowText = (row: Tokens.TableCell[]) => row.map((cell) => inline(cell.text)).join("  |  ");
          add({ heading: rowText(table.header), body: "", headingSize: 11 });
          for (const row of table.rows) add({ heading: "", body: rowText(row) });
          break;
        }
        case "html": {
          const body = stripHtml((token as Tokens.HTML).text);
          if (body) add({ heading: "", body });
          break;
        }
        case "paragraph":
        case "text": {
          const body = inline((token as Tokens.Paragraph | Tokens.Text).text);
          if (body) add({ heading: "", body });
          break;
        }
      }
    }
  }

  appendTokens(marked.lexer(markdown));
  if (!sections.length) throw new Error("Add some visible Markdown content first.");
  return createTextPdf("", sections);
}

import type { ToolMeta } from "./tools-registry";

const taskPhrases: [string, RegExp][] = [
  ["compress", /\b(?:shrink|compress)\b|\b(?:make|keep)\b.*\b(?:pdf|file)\b.*\b(?:smaller|under|below)\b|\breduce\b.*\b(?:pdf|size)\b/],
  ["jpg-to-pdf", /\b(?:combine|merge|join|put)\b.*\b(?:jpe?gs?|photos?|pictures?)\b|\b(?:jpe?gs?|photos?|pictures?)\b.*\b(?:to|into)\s+(?:(?:a|one)\s+)?pdf\b/],
  ["png-to-pdf", /\b(?:combine|merge|join|put)\b.*\bpngs?\b|\bpngs?\b.*\b(?:to|into)\s+(?:(?:a|one)\s+)?pdf\b/],
  ["pdf-to-jpg", /\bpdf\b.*\b(?:to|into)\s+(?:(?:a|separate)\s+)?(?:jpe?gs?|images?)\b/],
  ["pdf-to-word", /\bpdf\b.*\b(?:to|into)\s+(?:a\s+)?(?:word|docx)\b/],
  ["word-to-pdf", /\b(?:word|docx)\b.*\b(?:to|into)\s+(?:a\s+)?pdf\b/],
  ["merge", /\b(?:combine|join|merge)\b.*\bpdfs?\b/],
  ["rotate", /\b(?:sideways|upside down)\b.*\b(?:pdf|pages?|scans?)\b|\b(?:pdf|pages?|scans?)\b.*\b(?:sideways|upside down)\b/],
];
const commonWords = new Set(["a", "an", "and", "for", "i", "in", "my", "of", "one", "please", "the", "this", "to", "want", "with"]);

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
}

export function searchHomeTools(
  value: string,
  tools: readonly ToolMeta[],
  translate: (value: string) => string,
) {
  const query = normalize(value);
  if (!query) return [];

  const terms = query.split(" ").filter(word => !commonWords.has(word));
  const intents = new Set(taskPhrases.filter(([, pattern]) => pattern.test(query)).map(([slug]) => slug));

  const score = (tool: ToolMeta) => {
    const names = [tool.name, translate(tool.name), tool.seoSlug].map(normalize);
    const keywords = tool.keywords.map(normalize);
    if (names.includes(query)) return 100;
    if (keywords.includes(query)) return 95;
    if (intents.has(tool.slug)) return 90;
    if (names.some(name => name.startsWith(query))) return 80;

    const phrases = [...names, ...keywords, normalize(tool.tagline), normalize(translate(tool.tagline))];
    if (phrases.some(phrase => phrase.includes(query))) return 70;
    return terms.length && phrases.some(phrase => {
      const words = phrase.split(" ");
      return terms.every(term => words.some(word => word === term || (term.length >= 3 && word.startsWith(term))));
    }) ? 50 : 0;
  };

  return tools.filter(tool => tool.status === "ready")
    .map(tool => ({ tool, score: score(tool) }))
    .filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(match => match.tool);
}

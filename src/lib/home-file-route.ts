// Home upload must not silently discard extra or unsupported input files.
export function homeFileRoute(names: readonly string[]): string | null {
  if (!names.length) return null;
  const routes = names.map(name => {
    const ext = name.toLowerCase().split(".").pop();
    switch (ext) {
      case "pdf": return "compress";
      case "jpg": case "jpeg": return "jpg-to-pdf";
      case "png": return "png-to-pdf";
      case "docx": return "word-to-pdf";
      case "xls": case "xlsx": return "excel-to-pdf";
      case "pptx": return "powerpoint-to-pdf";
      case "html": case "htm": return "html-to-pdf";
      default: return null;
    }
  });
  const first = routes[0];
  if (!first || !routes.every(route => route === first)) return null;
  if (names.length === 1) return first;
  if (first === "compress") return "merge";
  return first === "jpg-to-pdf" || first === "png-to-pdf" ? first : null;
}

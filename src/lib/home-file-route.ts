const SINGLE_PDF_ACTIONS = ["compress", "edit", "split", "rotate", "pdf-to-jpg", "pdf-to-word"] as const;

// Offer only tools that can consume the entire selection.
export function homeFileActions(names: readonly string[]): readonly string[] {
  if (!names.length) return [];
  const routes = names.map(name => {
    const ext = name.toLowerCase().split(".").pop();
    switch (ext) {
      case "pdf": return "pdf";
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
  if (!first || !routes.every(route => route === first)) return [];
  if (first === "pdf") return names.length === 1 ? SINGLE_PDF_ACTIONS : ["merge"];
  if (names.length === 1 || first === "jpg-to-pdf" || first === "png-to-pdf") return [first];
  return [];
}

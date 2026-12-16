import { createFileRoute } from "@tanstack/react-router";
import { ToolsIndex } from "./tools";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: "Free PDF Tools for Editing, Conversion and Forms | LazyPDF" },
      {
        name: "description",
        content:
          "Find a free PDF tool by task. Merge files, rotate scans, flatten forms, reduce file size or convert documents. Check which tools process files on your device.",
      },
      {
        property: "og:title",
        content: "Free PDF Tools for Editing, Conversion and Forms | LazyPDF",
      },
      {
        property: "og:description",
        content: "Find a tool to edit, organize, convert or protect a PDF.",
      },
      { property: "og:url", content: "https://www.lazypdf.in/tools" },
    ],
    links: [{ rel: "canonical", href: "https://www.lazypdf.in/tools" }],
  }),
  component: ToolsIndex,
});

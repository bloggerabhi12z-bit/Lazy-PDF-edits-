import { createFileRoute } from "@tanstack/react-router";
import { ToolsIndex } from "./tools";

export const Route = createFileRoute("/tools/")({
  head: () => ({
    meta: [
      { title: "All PDF tools — Lazy PDF" },
      { name: "description", content: "Every Lazy PDF PDF tool in one place. Merge, split, compress, edit and convert PDFs. Most tools work locally in your browser." },
      { property: "og:title", content: "All PDF tools — Lazy PDF" },
      { property: "og:description", content: "Every Lazy PDF PDF tool in one place." },
      { property: "og:url", content: "https://www.lazypdf.in/tools" },
    ],
    links: [{ rel: "canonical", href: "https://www.lazypdf.in/tools" }],
  }),
  component: ToolsIndex,
});

import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { ABOUT_US } from "@/lib/company-page-content";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [{ title: "About Us | Lazy PDF" }, { name: "description", content: "Learn why we built LazyPDF, how our free PDF tools work, and our approach to local-first document processing, accessibility and privacy." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/about" }] }),
  component: () => <ContentPage title="About Us" content={ABOUT_US} />,
});

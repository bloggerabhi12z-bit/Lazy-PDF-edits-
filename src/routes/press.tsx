import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { PRESS } from "@/lib/company-page-content";

export const Route = createFileRoute("/press")({
  head: () => ({ meta: [{ title: "Press | Lazy PDF" }, { name: "description", content: "Find LazyPDF press and media contact information, learn about the project and its free PDF tools, and get in touch for media enquiries." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/press" }] }),
  component: () => <ContentPage title="Press" content={PRESS} />,
});

import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { COOKIES } from "@/lib/company-page-content";

export const Route = createFileRoute("/cookies")({
  head: () => ({ meta: [{ title: "Cookies Policy | Lazy PDF" }, { name: "description", content: "Learn how LazyPDF uses cookies and browser storage, how optional analytics work, and how to manage your privacy choices." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/cookies" }] }),
  component: () => <ContentPage title="Cookies Policy" content={COOKIES} />,
});

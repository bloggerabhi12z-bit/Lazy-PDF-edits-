import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { TERMS } from "@/lib/company-page-content";

export const Route = createFileRoute("/terms-and-conditions")({
  head: () => ({ meta: [{ title: "Terms & Conditions | Lazy PDF" }, { name: "description", content: "Read the terms for using LazyPDF, including acceptable use, document processing limitations, user responsibilities and service availability." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/terms-and-conditions" }] }),
  component: () => <ContentPage title="Terms & Conditions" content={TERMS} />,
});

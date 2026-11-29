import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { CONTACT_US } from "@/lib/company-page-content";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact Us | Lazy PDF" }, { name: "description", content: "Contact the LazyPDF team for help with PDF tools, conversion problems, feedback, feature suggestions and general questions about the website." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/contact" }] }),
  component: () => <ContentPage title="Contact Us" content={CONTACT_US} />,
});

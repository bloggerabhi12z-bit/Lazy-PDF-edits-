import { createFileRoute } from "@tanstack/react-router";
import { ContentPage } from "@/components/site/ContentPage";
import { PRIVACY_POLICY } from "@/lib/company-page-content";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({ meta: [{ title: "Privacy Policy | Lazy PDF" }, { name: "description", content: "Understand how LazyPDF handles your information, local PDF processing, server-assisted conversions, optional accounts and analytics." }], links: [{ rel: "canonical", href: "https://www.lazypdf.in/privacy-policy" }] }),
  component: () => <ContentPage title="Privacy Policy" content={PRIVACY_POLICY} />,
});

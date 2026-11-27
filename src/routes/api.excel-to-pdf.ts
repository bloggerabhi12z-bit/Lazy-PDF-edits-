import { requestOfficeConversion, officeReadiness } from "@/lib/office-conversion.server";
import { createFileRoute } from "@tanstack/react-router";

// LibreOffice conversion can take several seconds for larger documents —
// extend past Vercel's short default timeout.
export const maxDuration = 60;

export const Route = createFileRoute("/api/excel-to-pdf")({
  server: {
    handlers: {
      GET: () => officeReadiness(),
      POST: async ({ request }) => {
        const converterUrl = process.env.DOCX_CONVERTER_URL || "http://localhost:8081";

        try {
          const formData = await request.formData();
          const file = formData.get("file");

          if (!(file instanceof File) || file.size === 0) {
            return Response.json(
              { error: "No file provided", message: "Please upload an Excel workbook." },
              { status: 400 }
            );
          }

          if (!/\.xlsx?$/i.test(file.name)) {
            return Response.json(
              { error: "Invalid file type", message: "Only XLS and XLSX files are supported." },
              { status: 400 }
            );
          }

          if (file.size > 4 * 1024 * 1024) {
            return Response.json(
              { error: "File too large", message: "File size exceeds 4 MB limit." },
              { status: 413 }
            );
          }

          const forwardFormData = new FormData();
          forwardFormData.append("file", file);
          for (const [key, values, fallback] of [
            ["layout", ["width", "fit", "original"], "width"],
            ["paper", ["a3", "a4", "a2", "a1", "letter"], "a3"],
            ["orientation", ["auto", "portrait", "landscape"], "auto"],
          ] as const) {
            const value = formData.get(key);
            forwardFormData.append(key, typeof value === "string" && (values as readonly string[]).includes(value) ? value : fallback);
          }

          const converterSecret = process.env.DOCX_CONVERTER_SECRET;

          const response = await requestOfficeConversion(`${converterUrl}/convert-excel`, forwardFormData, converterSecret, request.signal);

          if (!response.ok) {
            console.warn("Excel worker rejected conversion", { status: response.status });
            const status = response.status;
            const message = status === 413 ? "File exceeds the 4 MB limit." : status === 400 ? "Choose a valid, non-empty Excel workbook." : status === 504 ? "Conversion took too long. Please try again." : "Excel conversion is temporarily unavailable. Please try again.";
            return Response.json({ error: "Conversion failed", message }, { status });
          }

          const pdfBlob = await response.blob();

          return new Response(pdfBlob, {
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `attachment; filename="${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.xlsx?$/i, ".pdf")}"`,
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("Excel to PDF conversion error:", error);

          const message = error instanceof Error ? error.message : "An unexpected error occurred";

          if (error instanceof Error && error.name === "TimeoutError") {
            return Response.json({ error: "Conversion timeout", message: "Conversion took too long. Please try again." }, { status: 504 });
          }

          if (message.includes("fetch") || message.includes("network") || message.includes("ECONNREFUSED")) {
            return Response.json(
              { error: "Service unavailable", message: "Unable to connect to PDF conversion service." },
              { status: 503 }
            );
          }

          return Response.json(
            { error: "Conversion error", message: "Excel conversion could not be completed. Please try again." },
            { status: 500 }
          );
        }
      },
    },
  },
});
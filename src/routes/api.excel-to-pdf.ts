import { requestOfficeConversion, officeReadiness, officeConversionFailure, officePdfBody, officeConverterConfig } from "@/lib/office-conversion.server";
import { createFileRoute } from "@tanstack/react-router";

// LibreOffice conversion can take several seconds for larger documents —
// extend past Vercel's short default timeout.
export const maxDuration = 60;

export const Route = createFileRoute("/api/excel-to-pdf")({
  server: {
    handlers: {
      GET: ({ request }) => officeReadiness(request),
      POST: async ({ request }) => {
        const started = performance.now();
        try {
          let config: ReturnType<typeof officeConverterConfig>;
          try { config = officeConverterConfig(request); }
          catch { config = null; }
          if (!config) return Response.json({ error: "CONFIG_MISSING_OR_INVALID", message: "The conversion service is not configured correctly. Please contact support." }, { status: 503, headers: { "Cache-Control": "no-store" } });
          const { base: converterUrl, secret: converterSecret } = config;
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


          const upstreamStarted = performance.now();
          const response = await requestOfficeConversion(`${converterUrl}/convert-excel`, forwardFormData, converterSecret, request.signal);

          if (!response.ok) return officeConversionFailure(response);

          const pdfBody = await officePdfBody(response);
          if (!pdfBody) {
            console.warn("Office worker returned invalid PDF");
            return Response.json({ error: "INVALID_PDF", message: "The conversion service did not return a valid PDF." }, { status: 502 });
          }

          const upstreamTiming = response.headers.get("Server-Timing") || "";
          const safeTiming = /^office;dur=\d+, upload;dur=\d+$/.test(upstreamTiming) ? upstreamTiming + ", " : "";
          const timings = safeTiming + `edge_upload;dur=${Math.round(upstreamStarted - started)}, upstream;dur=${Math.round(performance.now() - upstreamStarted)}`;
          return new Response(pdfBody, {
            headers: {
              "Content-Type": "application/pdf",
              "Content-Disposition": `attachment; filename="${file.name.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/\.xlsx?$/i, ".pdf")}"`,
              "Cache-Control": "no-store",
              "Server-Timing": timings,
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
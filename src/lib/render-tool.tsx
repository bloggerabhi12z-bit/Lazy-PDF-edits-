import { lazy, Suspense, useEffect, useState } from "react";
const MergeTool = lazy(() => import("@/components/tools/MergeTool").then(m => ({ default: m.MergeTool })));
const SplitTool = lazy(() => import("@/components/tools/SplitTool").then(m => ({ default: m.SplitTool })));
const CompressTool = lazy(() => import("@/components/tools/CompressTool").then(m => ({ default: m.CompressTool })));
const RotateTool = lazy(() => import("@/components/tools/RotateTool").then(m => ({ default: m.RotateTool })));
const ImagesToPdfTool = lazy(() => import("@/components/tools/ImagesToPdfTool").then(m => ({ default: m.ImagesToPdfTool })));
const ExtractPagesTool = lazy(() => import("@/components/tools/ExtractPagesTool").then(m => ({ default: m.ExtractPagesTool })));
const DeletePagesTool = lazy(() => import("@/components/tools/DeletePagesTool").then(m => ({ default: m.DeletePagesTool })));
const RearrangePagesTool = lazy(() => import("@/components/tools/RearrangePagesTool").then(m => ({ default: m.RearrangePagesTool })));
const WatermarkTool = lazy(() => import("@/components/tools/WatermarkTool").then(m => ({ default: m.WatermarkTool })));
const PageNumbersTool = lazy(() => import("@/components/tools/PageNumbersTool").then(m => ({ default: m.PageNumbersTool })));
const HeaderFooterTool = lazy(() => import("@/components/tools/HeaderFooterTool").then(m => ({ default: m.HeaderFooterTool })));
const MetadataTool = lazy(() => import("@/components/tools/MetadataTool").then(m => ({ default: m.MetadataTool })));
const RepairTool = lazy(() => import("@/components/tools/RepairTool").then(m => ({ default: m.RepairTool })));
const FlattenTool = lazy(() => import("@/components/tools/FlattenTool").then(m => ({ default: m.FlattenTool })));
const DuplicatePagesTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.DuplicatePagesTool })));
const MarkdownToPdfTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.MarkdownToPdfTool })));
const OcrImagesTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.OcrImagesTool })));
const PdfToLongImageTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.PdfToLongImageTool })));
const RemoveBlankPagesTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.RemoveBlankPagesTool })));
const RemoveMetadataTool = lazy(() => import("@/components/tools/StirlingTools").then(m => ({ default: m.RemoveMetadataTool })));
const ComparePdfsTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.ComparePdfsTool })));
const CropPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.CropPdfTool })));
const EditPdfTool = lazy(() => import("@/components/tools/EditPdfTool").then(m => ({ default: m.EditPdfTool })));
const EpubToPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.EpubToPdfTool })));
const ExcelToPdfTool = lazy(() => import("@/components/tools/OfficeToPdfTools").then(m => ({ default: m.ExcelToPdfTool })));
const ExtractImagesTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.ExtractImagesTool })));
const ExtractTextTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.ExtractTextTool })));
const FillFormsTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.FillFormsTool })));
const HtmlToPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.HtmlToPdfTool })));
const OcrPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.OcrPdfTool })));
const PdfToEpubTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.PdfToEpubTool })));
const PdfToExcelTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.PdfToExcelTool })));
const PdfToHtmlTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.PdfToHtmlTool })));
const PdfToImagesTool = lazy(() => import("@/components/tools/PdfToImagesTool").then(m => ({ default: m.PdfToImagesTool })));
const PdfToPowerPointTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.PdfToPowerPointTool })));
const PdfToWordTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.PdfToWordTool })));
const PowerPointToPdfTool = lazy(() => import("@/components/tools/OfficeToPdfTools").then(m => ({ default: m.PowerPointToPdfTool })));
const ProtectPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.ProtectPdfTool })));
const RedactPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.RedactPdfTool })));
const RemoveWatermarkTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.RemoveWatermarkTool })));
const ScanToPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.ScanToPdfTool })));
const SignPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.SignPdfTool })));
const UnlockPdfTool = lazy(() => import("@/components/tools/AdvancedTools").then(m => ({ default: m.UnlockPdfTool })));
const WordToPdfTool = lazy(() => import("@/components/tools/OfficeToPdfTools").then(m => ({ default: m.WordToPdfTool })));
import type { ReactNode } from "react";

// Keep the server HTML and first browser render identical. Browser-dependent
// PDF libraries must not be evaluated by server-side Suspense rendering.
function ToolLoading() {
  return <div role="status" aria-live="polite" className="flex min-h-[180px] items-center justify-center gap-3 rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">
    <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />
    Loading tool…
  </div>;
}

function ClientTool({ slug, compressionSize }: { slug: string; compressionSize?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return <ToolLoading />;
  return <Suspense fallback={<ToolLoading />}>{renderSelectedTool(slug, compressionSize)}</Suspense>;
}

export function renderTool(slug: string, compressionSize?: string): ReactNode {
  return <ClientTool key={slug} slug={slug} compressionSize={compressionSize} />;
}

function renderSelectedTool(slug: string, compressionSize?: string): ReactNode {
  switch (slug) {
    case "merge": return <MergeTool />;
    case "split": return <SplitTool />;
    case "compress": return <CompressTool initialMaxSize={compressionSize} />;
    case "rotate": return <RotateTool />;
    case "extract-pages": return <ExtractPagesTool />;
    case "delete-pages": return <DeletePagesTool />;
    case "rearrange-pages": return <RearrangePagesTool />;
    case "duplicate-pages": return <DuplicatePagesTool />;
    case "crop": return <CropPdfTool />;
    case "watermark": return <WatermarkTool />;
    case "remove-watermark": return <RemoveWatermarkTool />;
    case "page-numbers": return <PageNumbersTool />;
    case "header-footer": return <HeaderFooterTool />;
    case "metadata": return <MetadataTool />;
    case "remove-metadata": return <RemoveMetadataTool />;
    case "edit": return <EditPdfTool />;
    case "redact": return <RedactPdfTool />;
    case "compare": return <ComparePdfsTool />;
    case "protect": return <ProtectPdfTool />;
    case "unlock": return <UnlockPdfTool />;
    case "sign": return <SignPdfTool />;
    case "fill-forms": return <FillFormsTool />;
    case "repair": return <RepairTool />;
    case "flatten": return <FlattenTool />;
    case "remove-blank-pages": return <RemoveBlankPagesTool />;
    case "jpg-to-pdf":
      return <ImagesToPdfTool accept={{ "image/jpeg": [".jpg", ".jpeg"] }} hint="Drop JPG images. They'll be added in the order shown." />;
    case "png-to-pdf":
      return <ImagesToPdfTool accept={{ "image/png": [".png"] }} hint="Drop PNG images. They'll be added in the order shown." />;
    case "scan-to-pdf": return <ScanToPdfTool />;
    case "markdown-to-pdf": return <MarkdownToPdfTool />;
    case "pdf-to-jpg": return <PdfToImagesTool type="jpg" />;
    case "pdf-to-png": return <PdfToImagesTool type="png" />;
    case "extract-images": return <ExtractImagesTool />;
    case "extract-text": return <ExtractTextTool />;
    case "ocr": return <OcrPdfTool />;
    case "ocr-images": return <OcrImagesTool />;
    case "pdf-to-long-image": return <PdfToLongImageTool />;
    case "word-to-pdf": return <WordToPdfTool />;
    case "excel-to-pdf": return <ExcelToPdfTool />;
    case "powerpoint-to-pdf": return <PowerPointToPdfTool />;
    case "html-to-pdf": return <HtmlToPdfTool />;
    case "epub-to-pdf": return <EpubToPdfTool />;
    case "pdf-to-word": return <PdfToWordTool />;
    case "pdf-to-excel": return <PdfToExcelTool />;
    case "pdf-to-powerpoint": return <PdfToPowerPointTool />;
    case "pdf-to-html": return <PdfToHtmlTool />;
    case "pdf-to-epub": return <PdfToEpubTool />;
    default:
      return null;
  }
}

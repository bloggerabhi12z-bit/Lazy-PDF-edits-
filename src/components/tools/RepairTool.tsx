import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function RepairTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()), { throwOnInvalidObject: false });
      if (!src.getPageCount()) throw new Error("No recoverable pages.");
      const bytes = await src.save({ useObjectStreams: true, addDefaultPage: false });
      const check = await PDFDocument.load(bytes);
      if (check.getPageCount() !== src.getPageCount()) throw new Error("Page count changed.");
      downloadBlob(bytes, `lazy-pdf-repaired-${file.name}`);
      toast.success("Repaired PDF ready.");
    } catch {
      toast.error("Could not repair this file. Unlock password-protected PDFs first.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone onFiles={(fs) => setFile(fs[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Drop a damaged PDF." />
      ) : (
        <SingleFilePicker file={file} onChange={() => { if (!busy) setFile(null); }} />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Repair PDF
        </Button>
      </div>
    </div>
  );
}

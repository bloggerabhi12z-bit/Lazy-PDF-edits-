import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { downloadBlob } from "@/lib/download";
import { publishResult } from "@/lib/result-store";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function FlattenTool() {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    publishResult(null);
    try {
      const src = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      const form = src.getForm();
      if (!form.getFields().length) throw new Error("No supported interactive form fields found. This tool flattens form fields, not all PDF annotations.");
      form.flatten();
      if (form.getFields().length) throw new Error("Some form fields could not be flattened.");
      downloadBlob(await src.save(), `lazy-pdf-flattened-${file.name}`);
      toast.success("Flattened PDF ready.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Flatten failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file ? (
        <DropZone onFiles={(fs) => setFile(fs[0] ?? null)} accept={{ "application/pdf": [".pdf"] }} multiple={false} hint="Drop a PDF with form fields." />
      ) : (
        <SingleFilePicker file={file} onChange={() => { if (!busy) { setFile(null); publishResult(null); } }} />
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Flatten PDF
        </Button>
      </div>
    </div>
  );
}

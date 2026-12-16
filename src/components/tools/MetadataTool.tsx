import { useState } from "react";
import { readPdfVersion } from "@/lib/pdf-version";
import { publishResult } from "@/lib/result-store";
import { PDFDocument } from "pdf-lib";
import { DropZone } from "@/components/site/DropZone";
import { SingleFilePicker } from "@/components/site/SingleFilePicker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadBlob } from "@/lib/download";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export function MetadataTool() {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState<
    (ReturnType<typeof readPdfVersion> & { pages: number }) | null
  >(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [subject, setSubject] = useState("");
  const [keywords, setKeywords] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFiles(fs: File[]) {
    const f = fs[0];
    if (!f || busy) return;
    publishResult(null);
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await f.arrayBuffer()), {
        updateMetadata: false,
      });
      setSummary({ ...readPdfVersion(doc), pages: doc.getPageCount() });
      setFile(f);
      setTitle(doc.getTitle() ?? "");
      setAuthor(doc.getAuthor() ?? "");
      setSubject(doc.getSubject() ?? "");
      setKeywords((doc.getKeywords() ?? "") as string);
    } catch {
      toast.error("Could not read PDF metadata. Unlock protected PDFs first.");
    } finally {
      setBusy(false);
    }
  }

  async function run() {
    if (!file) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(new Uint8Array(await file.arrayBuffer()));
      doc.setTitle(title);
      doc.setAuthor(author);
      doc.setSubject(subject);
      doc.setKeywords(
        keywords
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
      );
      downloadBlob(await doc.save(), `lazy-pdf-metadata-${file.name}`);
      toast.success("Metadata updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {!file && busy ? (
        <p role="status">Reading PDF properties…</p>
      ) : !file ? (
        <DropZone
          onFiles={onFiles}
          accept={{ "application/pdf": [".pdf"] }}
          multiple={false}
          hint="Choose a PDF to check its version and properties on your device."
        />
      ) : (
        <SingleFilePicker
          file={file}
          onChange={() => {
            if (!busy) {
              setFile(null);
              setSummary(null);
              setTitle("");
              setAuthor("");
              setSubject("");
              setKeywords("");
              publishResult(null);
            }
          }}
        >
          {summary && (
            <div role="status" className="mb-5 rounded-xl bg-muted p-4">
              <p className="font-semibold">
                PDF version {summary.version} · {summary.pages}{" "}
                {summary.pages === 1 ? "page" : "pages"}
              </p>
              {summary.catalog && summary.catalog !== summary.header && (
                <p className="mt-1 text-sm">
                  File header {summary.header} · Document catalog {summary.catalog}
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                This is the declared version of your original file. Checking it leaves the file
                unchanged. Saving a new copy can change its version and invalidate digital
                signatures.
              </p>
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2" onChange={() => publishResult(null)}>
            <div>
              <Label htmlFor="t">Title</Label>
              <Input
                id="t"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="a">Author</Label>
              <Input
                id="a"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="s">Subject</Label>
              <Input
                id="s"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="k">Keywords (comma-separated)</Label>
              <Input
                id="k"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
        </SingleFilePicker>
      )}
      <div className="flex justify-end">
        <Button variant="action" size="xl" onClick={run} disabled={!file || busy}>
          {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save metadata
        </Button>
      </div>
    </div>
  );
}

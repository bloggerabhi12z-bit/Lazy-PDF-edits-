import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteText, useSiteStrings } from "@/lib/site-copy";
import { downloadBlob } from "@/lib/download";
import { getReplaceableText, replacePdfText } from "@/lib/replace-pdf-text";

type PageText = Awaited<ReturnType<typeof getReplaceableText>>;

export function ReplacePdfText({ original, onOpenEditor, onChangeFile }: {
  original: File;
  onOpenEditor: (file: File) => void;
  onChangeFile: () => void;
}) {
  const [file, setFile] = useState(original);
  const [pageIndex, setPageIndex] = useState(0);
  const [page, setPage] = useState<PageText | null>(null);
  const [targetIndex, setTargetIndex] = useState<number | null>(null);
  const [replacement, setReplacement] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const t = useSiteStrings(["Choose text", "Open this PDF in the editor"]);
  const target = page?.runs.find(run => run.index === targetIndex);
  const busy = loading || applying;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    getReplaceableText(file, pageIndex).then(result => {
      if (!cancelled) setPage(result);
    }).catch(error => {
      if (!cancelled) {
        setPage(null);
        setError(error instanceof Error ? error.message : "Could not read this PDF.");
      }
    }).finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => { cancelled = true; };
  }, [file, pageIndex]);

  async function applyReplacement() {
    if (!target || busy || !replacement.trim() || replacement === target.text) return;
    setApplying(true);
    setError("");
    setMessage("");
    try {
      const result = await replacePdfText(file, pageIndex, target, replacement);
      setLoading(true);
      setFile(result);
      setTargetIndex(null);
      setReplacement("");
      setMessage("Text replaced. You can make another edit or download the PDF.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not replace this text.");
    } finally {
      setApplying(false);
    }
  }

  const fieldStyle = "min-h-11 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm";
  return (
    <section aria-labelledby="replace-pdf-heading" className="mx-auto grid max-w-2xl gap-4 rounded-2xl border border-border bg-card p-4 sm:p-6">
      <div>
        <h2 id="replace-pdf-heading" className="font-display text-2xl">Replace original text</h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose selectable text written with a standard PDF font. Scans and some fonts are unavailable.</p>
        <p className="mt-2 break-all text-sm font-medium" translate="no">{file.name}</p>
      </div>
      <form className="grid gap-3" onSubmit={event => { event.preventDefault(); void applyReplacement(); }}>
        <div className="grid gap-3 sm:grid-cols-[7rem_1fr]">
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">
            PDF page
            <select className={fieldStyle} value={pageIndex} disabled={busy || !page} onChange={event => {
              setLoading(true);
              setPageIndex(Number(event.target.value));
              setTargetIndex(null);
              setReplacement("");
            }}>
              {Array.from({ length: page?.pageCount ?? 1 }, (_, index) => <option key={index} value={index}>{index + 1}</option>)}
            </select>
          </label>
          <label className="grid min-w-0 gap-1.5 text-sm font-medium">
            Original text
            <select className={fieldStyle} value={targetIndex ?? ""} disabled={busy || !page?.runs.length} onChange={event => {
              const index = event.target.value === "" ? null : Number(event.target.value);
              setTargetIndex(index);
              setReplacement(page?.runs.find(run => run.index === index)?.text ?? "");
            }}>
              <option value="">{t("Choose text")}</option>
              {page?.runs.map((run, index) => <option key={run.index} value={run.index} translate="no">{index + 1}. {run.text}</option>)}
            </select>
          </label>
        </div>
        <label className="grid gap-1.5 text-sm font-medium">
          Replacement text
          <Input value={replacement} disabled={busy || !target} maxLength={500} onChange={event => setReplacement(event.target.value)} className="min-h-11" />
        </label>
        <Button type="submit" variant="action" className="min-h-11 justify-self-start" disabled={busy || !target || !replacement.trim() || replacement === target.text}>
          {applying ? "Replacing…" : "Replace text"}
        </Button>
      </form>

      {loading && <p role="status" className="text-sm text-muted-foreground">Reading PDF text…</p>}
      {!busy && page?.runs.length === 0 && <p role="status" className="text-sm text-muted-foreground">This page has no text that can be replaced. You can open it in the editor to add text or notes.</p>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="text-sm text-muted-foreground"><SiteText source={message} /></p>}

      <div className="flex flex-wrap gap-2 border-t border-border pt-4">
        {file !== original && <Button type="button" variant="action" className="min-h-11" disabled={busy} onClick={() => downloadBlob(file, `lazy-pdf-edited-${file.name}`)}>Review and download PDF</Button>}
        <Button type="button" variant="outline" className="min-h-11" disabled={applying} onClick={() => onOpenEditor(file)}>{t("Open this PDF in the editor")}</Button>
        <Button type="button" variant="ghost" className="min-h-11" disabled={applying} onClick={onChangeFile}>Choose another PDF</Button>
      </div>
    </section>
  );
}

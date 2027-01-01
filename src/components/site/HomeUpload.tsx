import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowRight, Cloud, FolderOpen, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DropZone } from "@/components/site/DropZone";
import { SiteText, useSiteStrings } from "@/lib/site-copy";
import { FileList } from "@/components/site/FileList";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { stageFiles } from "@/lib/pending-files";
import { getTool, type ToolMeta } from "@/lib/tools-registry";
import { homeFileActions } from "@/lib/home-file-route";
import { MAX_COMPRESSION_FILE_SIZE } from "@/lib/compression-target";
import { legacyNetlifyEnabled } from "@/lib/deployment-features";

export function HomeUpload() {
  const navigate = useNavigate();
  const t = useSiteStrings([
    "PDF, images, Word, Excel, PowerPoint, and HTML",
    "Office conversion supports files up to 4 MB.",
    "Compress PDF accepts files up to 50 MB.",
    "The tool could not open. Please try again.",
  ]);
  const [files, setFiles] = useState<File[]>([]);
  const [cloudOpen, setCloudOpen] = useState(false);
  const [cloudUrl, setCloudUrl] = useState("");
  const [importing, setImporting] = useState(false);

  const [openingTool, setOpeningTool] = useState(false);
  const actionHeading = useRef<HTMLHeadingElement>(null);
  const hasFiles = files.length > 0;
  const actions = homeFileActions(files.map(file => file.name))
    .map(getTool)
    .filter((tool): tool is ToolMeta => tool?.status === "ready");

  useEffect(() => {
    if (hasFiles) actionHeading.current?.focus();
  }, [hasFiles]);

  const continueToTool = async (tool: ToolMeta) => {
    if (openingTool || !actions.includes(tool)) return;

    const isOffice = ["word-to-pdf", "excel-to-pdf", "powerpoint-to-pdf"].includes(tool.slug);
    if (isOffice && files[0].size > 4 * 1024 * 1024) {
      toast.error(t("Office conversion supports files up to 4 MB."));
      return;
    }
    if (tool.slug === "compress" && files[0].size > MAX_COMPRESSION_FILE_SIZE) {
      toast.error(t("Compress PDF accepts files up to 50 MB."));
      return;
    }

    setOpeningTool(true);
    const clearStaged = stageFiles(tool.seoSlug, files);
    try {
      await navigate({ to: "/$slug", params: { slug: tool.seoSlug } });
    } catch {
      clearStaged();
      toast.error(t("The tool could not open. Please try again."));
    } finally {
      setOpeningTool(false);
    }
  };

  const importCloudFile = async () => {
    setImporting(true);
    try {
      const response = await fetch("/.netlify/functions/cloud-import", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: cloudUrl }) });
      if (!response.ok) { const body = await response.json() as { error?: string }; throw new Error(body.error ?? "Cloud import failed."); }
      const blob = await response.blob();
      const disposition = response.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="([^"]+)"/)?.[1] ?? "cloud-file.pdf";
      const imported = new File([blob], filename, { type: blob.type });
      setCloudOpen(false);
      setCloudUrl("");
      toast.success("Cloud file imported securely.");
      setFiles([imported]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cloud import failed.");
    } finally { setImporting(false); }
  };

  return (
    <>
      <div className="glass-card rounded-2xl p-2.5 sm:p-4">
        {!hasFiles ? (
          <DropZone compact onFiles={setFiles} accept={{ "application/pdf": [".pdf"], "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel": [".xls"], "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"], "text/html": [".html", ".htm"] }} hint={t("PDF, images, Word, Excel, PowerPoint, and HTML")} />
        ) : (
          <div className="space-y-4" aria-busy={openingTool}>
            <FileList files={files} onRemove={index => {
              if (!openingTool) setFiles(items => items.filter((_, itemIndex) => itemIndex !== index));
            }} />
            <section aria-labelledby="home-file-actions">
              <h2 id="home-file-actions" ref={actionHeading} tabIndex={-1} className="font-display text-lg">
                <SiteText source="What would you like to do?" />
              </h2>
              {actions.length ? (
                <div className={actions.length > 1 ? "mt-3 grid gap-2 sm:grid-cols-2" : "mt-3"}>
                  {actions.map(tool => (
                    <Button
                      key={tool.slug}
                      type="button"
                      variant={actions.length === 1 ? "action" : "outline"}
                      className="min-h-11 w-full justify-between whitespace-normal text-left"
                      disabled={openingTool}
                      onClick={() => void continueToTool(tool)}
                    >
                      <SiteText source={tool.name} />
                      <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </Button>
                  ))}
                </div>
              ) : (
                <p role="status" className="mt-2 text-sm text-muted-foreground">
                  <SiteText source="Choose one document, several PDFs, or images of the same format. Remove files to change your selection." />
                </p>
              )}
            </section>
          </div>
        )}
        {legacyNetlifyEnabled ? <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => setCloudOpen(true)}><Cloud className="mr-2 h-4 w-4" />Upload from Google Drive</Button>
          <Button variant="outline" onClick={() => setCloudOpen(true)}><FolderOpen className="mr-2 h-4 w-4" />Upload from Dropbox</Button>
        </div> : null}
        <p className="mt-2 flex items-start justify-center gap-2 px-1 text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-signal" />
          <SiteText source="Most tools process files on your device. Office to PDF uses a server." />
        </p>
      </div>
      <Dialog open={cloudOpen} onOpenChange={setCloudOpen}><DialogContent><DialogHeader><DialogTitle>Import a shared cloud file</DialogTitle><DialogDescription>Paste a public Google Drive or Dropbox file link. The file is streamed once and immediately handed to your browser.</DialogDescription></DialogHeader><div className="grid gap-3"><Label htmlFor="cloud-url">Shared file URL</Label><Input id="cloud-url" type="url" value={cloudUrl} onChange={(event) => setCloudUrl(event.target.value)} placeholder="https://drive.google.com/file/d/..." /><Button onClick={() => void importCloudFile()} disabled={importing || !cloudUrl}>{importing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Import file</Button></div></DialogContent></Dialog>
    </>
  );
}

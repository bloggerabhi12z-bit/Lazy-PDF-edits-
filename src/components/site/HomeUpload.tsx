import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Cloud, FileCheck2, FolderOpen, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { DropZone } from "@/components/site/DropZone";
import { FileList } from "@/components/site/FileList";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { stageFiles } from "@/lib/pending-files";
import { getTool } from "@/lib/tools-registry";

import { homeFileRoute } from "@/lib/home-file-route";
import { legacyNetlifyEnabled } from "@/lib/deployment-features";

export function HomeUpload() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [cloudOpen, setCloudOpen] = useState(false);
  const [cloudUrl, setCloudUrl] = useState("");
  const [importing, setImporting] = useState(false);

  const continueToTool = async (selected = files) => {
    if (!selected.length) return;
    const route = homeFileRoute(selected.map(file => file.name));
    if (!route) { toast.error("Choose one document, multiple PDFs, or images of the same format. Use separate conversions for mixed file types."); return; }
    const tool = getTool(route);
    if (!tool || tool.status !== "ready") { toast.error("This conversion is not available yet."); return; }
    if (["word-to-pdf", "excel-to-pdf", "powerpoint-to-pdf"].includes(tool.slug) && (selected[0].size > 4 * 1024 * 1024)) { toast.error("Office conversion supports files up to 4 MB."); return; }
    stageFiles(selected);
    await navigate({ to: "/$slug", params: { slug: tool.seoSlug } });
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
      await continueToTool([imported]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Cloud import failed.");
    } finally { setImporting(false); }
  };

  return (
    <>
      <div className="glass-card rounded-[2rem] p-3 sm:p-5">
        {files.length === 0 ? <DropZone onFiles={setFiles} accept={{ "application/pdf": [".pdf"], "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel": [".xls"], "application/vnd.openxmlformats-officedocument.presentationml.presentation": [".pptx"], "text/html": [".html", ".htm"] }} hint="PDF, JPG, PNG, Word, Excel, PowerPoint, and HTML · local tools up to 200 MB; Office up to 4 MB" /> : <div className="space-y-4"><FileList files={files} onRemove={(index) => setFiles((items) => items.filter((_, itemIndex) => itemIndex !== index))} /><Button size="lg" className="w-full" onClick={() => void continueToTool()}><FileCheck2 className="mr-2 h-5 w-5" />Continue with the best tool</Button></div>}
        {legacyNetlifyEnabled ? <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <Button variant="outline" onClick={() => setCloudOpen(true)}><Cloud className="mr-2 h-4 w-4" />Upload from Google Drive</Button>
          <Button variant="outline" onClick={() => setCloudOpen(true)}><FolderOpen className="mr-2 h-4 w-4" />Upload from Dropbox</Button>
        </div> : <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground">Using Google Drive or Dropbox? Download the file to your device, then choose it here.</p>}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 text-signal" />Most tools process files locally. Word, Excel and PowerPoint to PDF use a server.</div>
      </div>
      <Dialog open={cloudOpen} onOpenChange={setCloudOpen}><DialogContent><DialogHeader><DialogTitle>Import a shared cloud file</DialogTitle><DialogDescription>Paste a public Google Drive or Dropbox file link. The file is streamed once and immediately handed to your browser.</DialogDescription></DialogHeader><div className="grid gap-3"><Label htmlFor="cloud-url">Shared file URL</Label><Input id="cloud-url" type="url" value={cloudUrl} onChange={(event) => setCloudUrl(event.target.value)} placeholder="https://drive.google.com/file/d/..." /><Button onClick={() => void importCloudFile()} disabled={importing || !cloudUrl}>{importing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Import file</Button></div></DialogContent></Dialog>
    </>
  );
}

import { useEffect } from "react";
import { useToolLanguage } from "@/lib/use-tool-language";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { FileCheck2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { takeStagedFiles } from "@/lib/pending-files";
import { getTool, getToolBySeoSlug } from "@/lib/tools-registry";
import { trackToolEvent } from "@/lib/privacy-consent";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  hint?: string;
  maxSize?: number;
}

const DEFAULT_MAX_SIZE = 200 * 1024 * 1024;

function trackSelection() {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const tool = parts.length === 1 ? getToolBySeoSlug(parts[0]) : parts.length === 2 && parts[0] === "tools" ? getTool(parts[1]) ?? getToolBySeoSlug(parts[1]) : undefined;
  if (tool?.status === "ready") trackToolEvent("file_selected", tool.slug);
}

export function DropZone({ onFiles, accept, multiple = true, hint, maxSize = DEFAULT_MAX_SIZE }: DropZoneProps) {
  const localized = useToolLanguage();
  useEffect(() => {
    const staged = takeStagedFiles();
    if (!staged.length) return;
    const accepted = staged.filter(file => file.size > 0 && file.size <= maxSize && (!accept || Object.entries(accept).some(([mime, extensions]) => file.type === mime || (mime.endsWith("/*") && file.type.startsWith(mime.slice(0, -1))) || extensions.some(ext => file.name.toLowerCase().endsWith(ext.toLowerCase())))));
    if (accepted.length !== staged.length) toast.error("Some files were empty, unsupported, or exceeded this tool’s size limit.");
    if (accepted.length) { trackSelection(); onFiles(multiple ? accepted : accepted.slice(0, 1)); }
  }, [multiple, onFiles, accept, maxSize]);

  const handleRejected = (rejections: FileRejection[]) => {
    const first = rejections[0];
    const message = first?.errors[0]?.code === "file-too-large"
      ? `Files must be smaller than ${Math.round(maxSize / 1024 / 1024)} MB.`
      : first?.errors[0]?.code === "file-too-small"
        ? "Empty files cannot be processed."
        : "That file type is not supported by this tool.";
    toast.error(message);
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDropAccepted: (files) => { if (files.length) trackSelection(); onFiles(files); },
    onDropRejected: handleRejected,
    accept,
    multiple,
    maxSize,
    minSize: 1,
  });

  return (
    <div
      {...getRootProps()}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed bg-card px-4 py-7 text-center outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:px-8 sm:py-14 ${
        isDragReject
          ? "border-destructive bg-destructive/5"
          : isDragActive
          ? "border-signal bg-signal-soft/70"
          : "border-border hover:border-signal/70 hover:bg-signal-soft/20 hover:shadow-sm"
      }`}
      aria-label="Select files or drag and drop files here"
    >
      <input
        {...getInputProps({
          style: {
            border: 0,
            clip: "rect(0px, 0px, 0px, 0px)",
            clipPath: "inset(50%)",
            height: "1px",
            margin: "0px -1px -1px 0px",
            overflow: "hidden",
            padding: 0,
            position: "absolute",
            width: "1px",
            whiteSpace: "nowrap",
          },
        })}
      />
      <div
        className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-signal-soft text-signal transition-transform group-hover:-translate-y-1"
      >
        {isDragActive && !isDragReject ? <FileCheck2 className="h-8 w-8" /> : <UploadCloud className="h-8 w-8" />}
      </div>
      <div className="mt-5 text-lg font-semibold tracking-tight sm:text-xl">
        {isDragReject ? "This file cannot be used" : isDragActive ? "Drop your files" : multiple ? "Add your files" : "Add your file"}
      </div>
      <p className="mt-2 text-sm text-muted-foreground">
        {isDragActive ? "" : "Choose from your device or drag and drop here"}
      </p>
      {!isDragActive && !isDragReject && (
        <span className="mt-5 inline-flex min-h-12 items-center rounded-lg bg-signal px-6 text-sm font-semibold text-white shadow-sm transition group-hover:-translate-y-px">
          {localized.choose ? <span lang={localized.language.code} dir={localized.language.dir}>{localized.choose}</span> : multiple ? "Choose files" : "Choose file"}
        </span>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        {hint ?? `PDF and supported source files up to ${Math.round(maxSize / 1024 / 1024)} MB`}
      </p>
    </div>
  );
}

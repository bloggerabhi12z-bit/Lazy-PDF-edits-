import { useHydrated } from "@tanstack/react-router";
import { useContext, useEffect } from "react";
import { useSiteStrings } from "@/lib/site-copy";
import { useToolLanguage } from "@/lib/use-tool-language";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { FileCheck2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { DEFAULT_LOCAL_FILE_LIMIT, takeStagedFiles, ToolFileDestinationContext } from "@/lib/pending-files";
import { getTool, getToolBySeoSlug } from "@/lib/tools-registry";
import { trackToolEvent } from "@/lib/privacy-consent";

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: Accept;
  multiple?: boolean;
  hint?: string;
  maxSize?: number;
  compact?: boolean;
  disabled?: boolean;
}

function trackSelection(event: "file_selected" | "file_rejected" = "file_selected") {
  const parts = window.location.pathname.split("/").filter(Boolean);
  const tool = parts.length === 1 ? getToolBySeoSlug(parts[0]) : parts.length === 2 && parts[0] === "tools" ? getTool(parts[1]) ?? getToolBySeoSlug(parts[1]) : undefined;
  if (tool?.status === "ready") trackToolEvent(event, tool.slug);
}

export function DropZone({ onFiles, accept, multiple = true, hint, maxSize = DEFAULT_LOCAL_FILE_LIMIT, compact = false, disabled = false }: DropZoneProps) {
  const ready = useHydrated();
  const destination = useContext(ToolFileDestinationContext);
  const localized = useToolLanguage();
  const t = useSiteStrings([
    "File upload", "Choose files", "Choose file", "Empty files cannot be processed.",
    "That file type is not supported by this tool.", "Some files were empty, unsupported, or exceeded this tool’s size limit.",
  ]);
  const stagedRejection = t("Some files were empty, unsupported, or exceeded this tool’s size limit.");
  useEffect(() => {
    if (!ready || !destination) return;

    // The router can update the URL while the previous tool is still mounted.
    // Match the rendered tool and wait for its mount effects before delivering files.
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const staged = takeStagedFiles(destination);
      if (!staged.length) return;

      const accepted = staged.filter(file => file.size > 0 && file.size <= maxSize && (!accept || Object.entries(accept).some(([mime, extensions]) => file.type === mime || (mime.endsWith("/*") && file.type.startsWith(mime.slice(0, -1))) || extensions.some(ext => file.name.toLowerCase().endsWith(ext.toLowerCase())))));
      if (accepted.length !== staged.length) {
        trackSelection("file_rejected");
        toast.error(stagedRejection);
      }
      if (accepted.length) {
        trackSelection();
        onFiles(multiple ? accepted : accepted.slice(0, 1));
      }
    });

    return () => { cancelled = true; };
  }, [ready, destination, multiple, onFiles, accept, maxSize, stagedRejection]);

  const handleRejected = (rejections: FileRejection[]) => {
    if (rejections.length) trackSelection("file_rejected");
    const first = rejections[0];
    const message = first?.errors[0]?.code === "file-too-large"
      ? `Files must be smaller than ${Math.round(maxSize / 1024 / 1024)} MB.`
      : first?.errors[0]?.code === "file-too-small"
        ? t("Empty files cannot be processed.")
        : t("That file type is not supported by this tool.");
    toast.error(message);
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject, open } = useDropzone({
    onDropAccepted: (files) => { if (files.length) trackSelection(); onFiles(files); },
    onDropRejected: handleRejected,
    accept,
    multiple,
    maxSize,
    minSize: 1,
    disabled,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <div
      {...getRootProps({ role: "group", "aria-label": t("File upload") })}
      className={`group relative overflow-hidden rounded-2xl border-2 border-dashed bg-card px-4 text-center outline-none transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:px-8 ${compact ? "py-4 sm:py-6" : "py-7 sm:py-14"} ${
        isDragReject
          ? "border-destructive bg-destructive/5"
          : isDragActive
          ? "border-signal bg-signal-soft/70"
          : "border-border hover:border-signal/70 hover:bg-signal-soft/20 hover:shadow-sm"
      }`}
    >
      <input
        {...getInputProps({
          "aria-hidden": true,
          "aria-label": localized.choose ?? t(multiple ? "Choose files" : "Choose file"),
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
      {!compact && <div aria-hidden="true"
        className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-signal-soft text-signal transition-transform group-hover:-translate-y-1"
      >
        {isDragActive && !isDragReject ? <FileCheck2 className="h-8 w-8" /> : <UploadCloud className="h-8 w-8" />}
      </div>}
      {(!compact || isDragActive || isDragReject) && <div className={`${compact ? "" : "mt-5"} text-lg font-semibold tracking-tight sm:text-xl`}>
        {isDragReject ? "This file cannot be used" : isDragActive ? "Drop your files" : multiple ? "Add your files" : "Add your file"}
      </div>}
      {!compact && <p className="mt-2 text-sm text-muted-foreground">
        {isDragActive ? "" : "Choose from your device or drag and drop here"}
      </p>}
      {!isDragActive && !isDragReject && (
        <button type="button" disabled={!ready || disabled} onClick={open} className={`${compact ? "w-full justify-center sm:w-auto" : "mt-5"} inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-lg bg-signal px-6 text-sm font-semibold text-signal-foreground shadow-sm transition hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50`}>
          {compact && <UploadCloud aria-hidden="true" className="h-5 w-5 shrink-0" />}
          {localized.choose ? <span lang={localized.language.code} dir={localized.language.dir}>{localized.choose}</span> : t(multiple ? "Choose files" : "Choose file")}
        </button>
      )}
      {compact && <p className="mt-2 hidden text-sm text-muted-foreground sm:block">Or drag and drop files here</p>}
      <p className="mt-3 text-xs text-muted-foreground">
        {hint ?? `PDF and supported source files up to ${Math.round(maxSize / 1024 / 1024)} MB`}
      </p>
    </div>
  );
}

import { publishResult, type DownloadResult } from "./result-store";

export function downloadBlob(
  bytes: Uint8Array | Blob,
  filename: string,
  mime = "application/pdf",
  options?: Pick<DownloadResult, "sizeLimit"> & { offerCompression?: boolean },
) {
  const blob = bytes instanceof Blob ? bytes : new Blob([bytes as BlobPart], { type: mime });
  const { offerCompression, ...resultOptions } = options ?? {};
  const url = URL.createObjectURL(blob);
  publishResult({
    name: filename,
    mime: blob.type || mime,
    size: blob.size,
    url,
    createdAt: Date.now(),
    ...resultOptions,
    ...(offerCompression ? { compressionSource: blob } : {}),
  });
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

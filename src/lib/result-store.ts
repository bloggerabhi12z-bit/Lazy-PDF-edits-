import { useEffect, useState } from "react";

export type DownloadResult = {
  name: string;
  mime: string;
  size: number;
  url: string;
  createdAt: number;
  sizeLimit?: number;
  compressionSource?: Blob;
};

let current: DownloadResult | null = null;
const listeners = new Set<(r: DownloadResult | null) => void>();

// Observe only new successful results. Preview re-renders, resets and downloads
// must not add history entries. No document data is passed to these listeners.
const exportListeners = new Set<(slug?: string) => void>();
export function subscribeToExports(listener: (slug?: string) => void) {
  exportListeners.add(listener);
  return () => {
    exportListeners.delete(listener);
  };
}

export function notifyExport(slug?: string) {
  exportListeners.forEach((listener) => listener(slug));
}

export function publishResult(r: DownloadResult | null) {
  if (current && current.url && current.url !== r?.url) {
    // revoke previous
    try {
      URL.revokeObjectURL(current.url);
    } catch {
      /* noop */
    }
  }
  if (r && r !== current) notifyExport();
  current = r;
  listeners.forEach((l) => l(current));
}

export function useLastResult() {
  const [r, setR] = useState<DownloadResult | null>(current);
  useEffect(() => {
    listeners.add(setR);
    setR(current);
    return () => {
      listeners.delete(setR);
    };
  }, []);
  return r;
}

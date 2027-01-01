import { createContext } from "react";

export const ToolFileDestinationContext = createContext<string | null>(null);
export const DEFAULT_LOCAL_FILE_LIMIT = 200 * 1024 * 1024;

let pending: { destination: string; files: File[]; clear: () => void } | undefined;

export function stageFiles(destination: string, files: File[]) {
  pending?.clear();
  const clear = () => {
    clearTimeout(timeout);
    if (pending?.clear === clear) pending = undefined;
  };
  const timeout = setTimeout(clear, 60_000);
  pending = { destination, files, clear };
  return clear;
}

export function takeStagedFiles(destination: string) {
  if (pending?.destination !== destination) return [];
  const { files, clear } = pending;
  clear();
  return files;
}

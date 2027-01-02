export const MAX_COMPRESSION_FILE_SIZE = 50 * 1024 * 1024;
export const uploadSizePresets = [
  { value: "100000bytes", label: "100 KB (100,000 bytes)" },
  { value: "200000bytes", label: "200 KB (200,000 bytes)" },
  { value: "970KB", label: "Under 1 MB (993,280 bytes)" },
] as const;
export const sizeUnits = { KB: 1024, MB: 1024 * 1024, bytes: 1 };
export type SizeUnit = keyof typeof sizeUnits;

export function readTargetBytes(target: string, unit: SizeUnit) {
  if (!target.trim()) return 0;
  const value = Number(target) * sizeUnits[unit];
  const bytes = unit === "bytes" ? value : Math.floor(value);
  return Number.isSafeInteger(bytes) && bytes > 0 ? bytes : null;
}

export function parseCompressionSize(value: unknown) {
  if (typeof value !== "string") return undefined;
  const sizes = [...value.normalize("NFKC").matchAll(/(?<![\w.,+\-])([+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?)\s*(kb|mb|bytes?)\b/gi)];
  if (sizes.length !== 1) return undefined;

  const [, amount, suffix] = sizes[0];
  const target = String(Number(amount.replaceAll(",", "")));
  const unit: SizeUnit = suffix.toLowerCase().startsWith("byte") ? "bytes" : suffix.toUpperCase() === "KB" ? "KB" : "MB";
  if (!readTargetBytes(target, unit)) return undefined;

  return { target, unit };
}

export const compressionProfiles = [
  { label: "High quality", dpi: 150, quality: 0.85 },
  { label: "Balanced", dpi: 110, quality: 0.65 },
  { label: "Smallest", dpi: 72, quality: 0.45 },
  { label: "Strong", dpi: 60, quality: 0.35 },
  { label: "Very strong", dpi: 48, quality: 0.25 },
  { label: "Extreme", dpi: 36, quality: 0.18 },
  { label: "Minimum size", dpi: 24, quality: 0.12 },
] as const;

// Search a finite set of profiles, jumping down when far from the target.
// If a jump succeeds, test the skipped profile(s) before returning.
export async function searchCompression<T extends { byteLength: number }>(
  start: number, target: number, encode: (index: number) => Promise<T>,
  onCandidate: (candidate: T, index: number) => void,
): Promise<void> {
  const last = compressionProfiles.length - 1;
  let index = Math.max(0, Math.min(last, Math.trunc(start)));
  let previousFailure = index - 1;
  while (true) {
    const candidate = await encode(index);
    onCandidate(candidate, index);
    if (!target) return;
    if (candidate.byteLength <= target) {
      // Prefer the highest-quality tested candidate that meets the limit.
      for (let i = previousFailure + 1; i < index; i++) {
        const better = await encode(i);
        onCandidate(better, i);
        if (better.byteLength <= target) break;
      }
      return;
    }
    if (index === last) return;
    previousFailure = index;
    index = Math.min(last, index + (candidate.byteLength > target * 2.5 ? 2 : 1));
  }
}

import workerPath from "tesseract.js/dist/worker.min.js?url";

export const OCR_LANGUAGES = [
  ["eng", "English"], ["hin", "Hindi"], ["mar", "Marathi"], ["ben", "Bengali"],
  ["tam", "Tamil"], ["tel", "Telugu"], ["guj", "Gujarati"], ["kan", "Kannada"],
  ["mal", "Malayalam"], ["pan", "Punjabi"], ["urd", "Urdu"], ["ori", "Odia"],
  ["asm", "Assamese"], ["nep", "Nepali"], ["san", "Sanskrit"],
] as const;

export type OcrLanguage = (typeof OCR_LANGUAGES)[number][0];

export async function createOcrWorker(languages: OcrLanguage[]) {
  const { createWorker, OEM } = await import("tesseract.js");
  let rejectStartup: ((reason: unknown) => void) | undefined;
  const startupFailure = new Promise<never>((_, reject) => { rejectStartup = reject; });

  try {
    return await Promise.race([
      createWorker(languages, OEM.LSTM_ONLY, {
        workerPath,
        workerBlobURL: false,
        // Tesseract reports language-download failures to this callback
        // without rejecting its worker startup promise.
        errorHandler: error => rejectStartup?.(error),
      }),
      startupFailure,
    ]);
  } catch (error) {
    throw new Error("Could not load OCR. Check your connection and try again.", { cause: error });
  } finally {
    rejectStartup = undefined;
  }
}

export async function createPdfOcrWorker(language: OcrLanguage, includeEnglish: boolean) {
  const { PSM } = await import("tesseract.js");
  const languages: OcrLanguage[] = includeEnglish && language !== "eng" ? [language, "eng"] : [language];
  const worker = await createOcrWorker(languages);
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: "1" });
    return worker;
  } catch (error) {
    await worker.terminate().catch(() => {});
    throw error;
  }
}

function enhanceScanContrast(source: HTMLCanvasElement, adjusted: HTMLCanvasElement) {
  const scale = Math.min(2 / 3, Math.sqrt(4_000_000 / (source.width * source.height)));
  adjusted.width = Math.max(1, Math.round(source.width * scale));
  adjusted.height = Math.max(1, Math.round(source.height * scale));
  const { width, height } = adjusted;
  const context = adjusted.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Could not prepare the scanned page.");
  context.fillStyle = "white";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingQuality = "high";
  context.filter = "blur(0.7px)";
  context.drawImage(source, 0, 0, width, height);
  context.filter = "none";
  const foreground = context.getImageData(0, 0, width, height);

  // A small, blurred copy estimates the uneven paper background behind the ink.
  const thumbnail = document.createElement("canvas");
  thumbnail.width = Math.max(1, Math.round(width / 65));
  thumbnail.height = Math.max(1, Math.round(height / 65));
  const backdrop = thumbnail.getContext("2d");
  if (!backdrop) throw new Error("Could not estimate scan contrast.");
  backdrop.imageSmoothingQuality = "high";
  backdrop.drawImage(adjusted, 0, 0, thumbnail.width, thumbnail.height);
  context.drawImage(thumbnail, 0, 0, width, height);
  const background = context.getImageData(0, 0, width, height).data;

  for (let i = 0; i < foreground.data.length; i += 4) {
    const red = background[i] - foreground.data[i];
    const green = background[i + 1] - foreground.data[i + 1];
    const blue = background[i + 2] - foreground.data[i + 2];
    const difference = red * 0.2126 + green * 0.7152 + blue * 0.0722;
    const shade = 255 - Math.max(0, difference - 3) * 17;
    foreground.data[i] = shade;
    foreground.data[i + 1] = shade;
    foreground.data[i + 2] = shade;
  }
  context.putImageData(foreground, 0, 0);
}

export async function recognizeOfficeScan(
  worker: Awaited<ReturnType<typeof createPdfOcrWorker>>,
  canvas: HTMLCanvasElement,
  pageWidth: number,
  signal?: AbortSignal,
) {
  async function recognize(input: HTMLCanvasElement) {
    signal?.throwIfAborted();
    await worker.setParameters({ user_defined_dpi: String(Math.max(70, Math.round(input.width / pageWidth * 72))) });
    const { data } = await worker.recognize(input, {}, { text: true, blocks: true });
    signal?.throwIfAborted();
    return { data, width: input.width, height: input.height };
  }

  const original = await recognize(canvas);
  const originalLength = original.data.text.trim().length;
  if (originalLength && original.data.confidence >= 65) return original;

  const adjusted = document.createElement("canvas");
  try {
    enhanceScanContrast(canvas, adjusted);
    const retry = await recognize(adjusted);
    const retryLength = retry.data.text.trim().length;
    if (retryLength && retryLength >= originalLength * 0.65 && retry.data.confidence > original.data.confidence) return retry;
  } catch {
    signal?.throwIfAborted();
  } finally {
    adjusted.width = 0;
    adjusted.height = 0;
  }
  return original;
}

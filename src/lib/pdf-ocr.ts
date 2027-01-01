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

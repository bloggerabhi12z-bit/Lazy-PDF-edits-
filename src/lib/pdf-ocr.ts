export const OCR_LANGUAGES = [
  ["eng", "English"], ["hin", "Hindi"], ["mar", "Marathi"], ["ben", "Bengali"],
  ["tam", "Tamil"], ["tel", "Telugu"], ["guj", "Gujarati"], ["kan", "Kannada"],
  ["mal", "Malayalam"], ["pan", "Punjabi"], ["urd", "Urdu"], ["ori", "Odia"],
  ["asm", "Assamese"], ["nep", "Nepali"], ["san", "Sanskrit"],
] as const;

export type OcrLanguage = (typeof OCR_LANGUAGES)[number][0];

export async function createPdfOcrWorker(language: OcrLanguage, includeEnglish: boolean) {
  const { createWorker, PSM } = await import("tesseract.js");
  const languages = includeEnglish && language !== "eng" ? [language, "eng"] : [language];
  const worker = await createWorker(languages);
  try {
    await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, preserve_interword_spaces: "1" });
    return worker;
  } catch (error) {
    await worker.terminate().catch(() => {});
    throw error;
  }
}

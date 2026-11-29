import { DRAFT_TOOL_COPY } from "./shared-language-copy";
import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { getPublishedLanguage, getLanguage, LANGUAGE_STORAGE_KEY, LANGUAGE_CHANGE_EVENT, LOCALIZED_TOOL_SLUGS } from "./languages";

const labels: Record<string, string[]> = {
  "hi": [
    "फ़ाइल चुनें",
    "फ़ाइल डाउनलोड करें",
    "प्रोसेस हो रहा है…"
  ],
  "mr": [
    "फाइल निवडा",
    "फाइल डाउनलोड करा",
    "प्रक्रिया सुरू आहे…"
  ],
  "gu": [
    "ફાઇલ પસંદ કરો",
    "ફાઇલ ડાઉનલોડ કરો",
    "પ્રક્રિયા ચાલુ છે…"
  ],
  "ta": [
    "கோப்பைத் தேர்ந்தெடுக்கவும்",
    "கோப்பைப் பதிவிறக்கவும்",
    "செயலாக்கப்படுகிறது…"
  ],
  "te": [
    "ఫైల్‌ను ఎంచుకోండి",
    "ఫైల్‌ను డౌన్‌లోడ్ చేయండి",
    "ప్రాసెస్ అవుతోంది…"
  ],
  "bn": [
    "ফাইল নির্বাচন করুন",
    "ফাইল ডাউনলোড করুন",
    "প্রক্রিয়া চলছে…"
  ],
  "kn": [
    "ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ",
    "ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ",
    "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ…"
  ],
  "ml": [
    "ഫയൽ തിരഞ്ഞെടുക്കുക",
    "ഫയൽ ഡൗൺലോഡ് ചെയ്യുക",
    "പ്രോസസ്സ് ചെയ്യുന്നു…"
  ],
  "pa": [
    "ਫਾਈਲ ਚੁਣੋ",
    "ਫਾਈਲ ਡਾਊਨਲੋਡ ਕਰੋ",
    "ਪ੍ਰਕਿਰਿਆ ਜਾਰੀ ਹੈ…"
  ],
  "or": [
    "ଫାଇଲ୍ ବାଛନ୍ତୁ",
    "ଫାଇଲ୍ ଡାଉନଲୋଡ୍ କରନ୍ତୁ",
    "ପ୍ରକ୍ରିୟା ଚାଲିଛି…"
  ],
  "as": [
    "ফাইল বাছনি কৰক",
    "ফাইল ডাউনলোড কৰক",
    "প্ৰক্ৰিয়া চলি আছে…"
  ],
  "ur": [
    "فائل منتخب کریں",
    "فائل ڈاؤن لوڈ کریں",
    "کارروائی جاری ہے…"
  ],
  "ne": [
    "फाइल छान्नुहोस्",
    "फाइल डाउनलोड गर्नुहोस्",
    "प्रक्रिया हुँदैछ…"
  ],
  "es": [
    "Seleccionar archivo",
    "Descargar archivo",
    "Procesando…"
  ],
  "pt": [
    "Selecionar arquivo",
    "Baixar arquivo",
    "Processando…"
  ],
  "fr": [
    "Sélectionner un fichier",
    "Télécharger le fichier",
    "Traitement en cours…"
  ],
  "de": [
    "Datei auswählen",
    "Datei herunterladen",
    "Wird verarbeitet…"
  ],
  "it": [
    "Seleziona file",
    "Scarica file",
    "Elaborazione in corso…"
  ],
  "ar": [
    "اختر ملفًا",
    "تنزيل الملف",
    "جارٍ المعالجة…"
  ],
  "id": [
    "Pilih file",
    "Unduh file",
    "Sedang memproses…"
  ],
  "tr": [
    "Dosya seç",
    "Dosyayı indir",
    "İşleniyor…"
  ],
  "ru": [
    "Выбрать файл",
    "Скачать файл",
    "Обработка…"
  ],
  "ja": [
    "ファイルを選択",
    "ファイルをダウンロード",
    "処理中…"
  ],
  "ko": [
    "파일 선택",
    "파일 다운로드",
    "처리 중…"
  ],
  "zh-hans": [
    "选择文件",
    "下载文件",
    "正在处理…"
  ],
  "zh-hant": [
    "選擇檔案",
    "下載檔案",
    "處理中…"
  ],
  "vi": [
    "Chọn tệp",
    "Tải tệp xuống",
    "Đang xử lý…"
  ],
  "th": [
    "เลือกไฟล์",
    "ดาวน์โหลดไฟล์",
    "กำลังประมวลผล…"
  ],
  "pl": [
    "Wybierz plik",
    "Pobierz plik",
    "Przetwarzanie…"
  ],
  "nl": [
    "Bestand kiezen",
    "Bestand downloaden",
    "Bezig met verwerken…"
  ],
  "uk": [
    "Вибрати файл",
    "Завантажити файл",
    "Обробка…"
  ],
  "fa": [
    "انتخاب فایل",
    "دانلود فایل",
    "در حال پردازش…"
  ],
  "he": [
    "בחירת קובץ",
    "הורדת קובץ",
    "מעבד…"
  ],
  "ms": [
    "Pilih fail",
    "Muat turun fail",
    "Sedang diproses…"
  ],
  "fil": [
    "Pumili ng file",
    "I-download ang file",
    "Pinoproseso…"
  ],
  "ro": [
    "Alege fișierul",
    "Descarcă fișierul",
    "Se procesează…"
  ],
  "el": [
    "Επιλογή αρχείου",
    "Λήψη αρχείου",
    "Επεξεργασία…"
  ],
  "cs": [
    "Vybrat soubor",
    "Stáhnout soubor",
    "Zpracování…"
  ],
  "hu": [
    "Fájl kiválasztása",
    "Fájl letöltése",
    "Feldolgozás…"
  ],
  "sv": [
    "Välj fil",
    "Ladda ner fil",
    "Bearbetar…"
  ],
  "da": [
    "Vælg fil",
    "Download fil",
    "Behandler…"
  ],
  "nb": [
    "Velg fil",
    "Last ned fil",
    "Behandler…"
  ],
  "fi": [
    "Valitse tiedosto",
    "Lataa tiedosto",
    "Käsitellään…"
  ],
  "sk": [
    "Vybrať súbor",
    "Stiahnuť súbor",
    "Spracovanie…"
  ],
  "bg": [
    "Избери файл",
    "Изтегли файл",
    "Обработка…"
  ],
  "hr": [
    "Odaberi datoteku",
    "Preuzmi datoteku",
    "Obrada…"
  ],
  "sr": [
    "Изабери датотеку",
    "Преузми датотеку",
    "Обрада…"
  ],
  "sw": [
    "Chagua faili",
    "Pakua faili",
    "Inachakatwa…"
  ],
  "af": [
    "Kies lêer",
    "Laai lêer af",
    "Besig om te verwerk…"
  ],
  "ca": [
    "Selecciona el fitxer",
    "Descarrega el fitxer",
    "Processant…"
  ],
  "lt": [
    "Pasirinkti failą",
    "Atsisiųsti failą",
    "Apdorojama…"
  ],
  "lv": [
    "Izvēlēties failu",
    "Lejupielādēt failu",
    "Notiek apstrāde…"
  ],
  "et": [
    "Vali fail",
    "Laadi fail alla",
    "Töötlemine…"
  ],
  "sl": [
    "Izberi datoteko",
    "Prenesi datoteko",
    "Obdelava…"
  ],
  "az": [
    "Fayl seç",
    "Faylı endir",
    "Emal olunur…"
  ],
  "uz": [
    "Faylni tanlang",
    "Faylni yuklab oling",
    "Qayta ishlanmoqda…"
  ],
  "kk": [
    "Файлды таңдау",
    "Файлды жүктеп алу",
    "Өңделуде…"
  ],
  "ka": [
    "ფაილის არჩევა",
    "ფაილის ჩამოტვირთვა",
    "მუშავდება…"
  ],
  "hy": [
    "Ընտրել ֆայլը",
    "Ներբեռնել ֆայլը",
    "Մշակվում է…"
  ],
  "si": [
    "ගොනුව තෝරන්න",
    "ගොනුව බාගන්න",
    "සැකසෙමින් පවතී…"
  ],
  "my": [
    "ဖိုင်ရွေးရန်",
    "ဖိုင်ဒေါင်းလုဒ်လုပ်ရန်",
    "လုပ်ဆောင်နေသည်…"
  ],
  "km": [
    "ជ្រើសឯកសារ",
    "ទាញយកឯកសារ",
    "កំពុងដំណើរការ…"
  ],
  "am": [
    "ፋይል ይምረጡ",
    "ፋይል ያውርዱ",
    "በሂደት ላይ…"
  ]
};

// English remains the SSR/default locale. The saved setting is applied only
// after hydration; do not change the canonical English SEO content for crawlers.
export function usePreferredLanguage() {
  const path = useRouterState({ select: s => s.location.pathname });
  const [stored, setStored] = useState("en");
  useEffect(() => {
    const sync = () => { try { setStored(localStorage.getItem(LANGUAGE_STORAGE_KEY) || "en"); } catch { setStored("en"); } };
    sync();
    window.addEventListener(LANGUAGE_CHANGE_EVENT,sync);
    window.addEventListener("storage",sync);
    return ()=>{window.removeEventListener(LANGUAGE_CHANGE_EVENT,sync);window.removeEventListener("storage",sync);};
  }, [path]);
  return getPublishedLanguage(path.split("/")[1]) ?? getLanguage(stored) ?? getPublishedLanguage("en")!;
}
export function useToolLanguage(seoSlug?: string) {
  const language = usePreferredLanguage();
  const draft = DRAFT_TOOL_COPY[language.code];
  const texts = labels[language.code] ?? draft?.slice(8);
  const index = seoSlug ? LOCALIZED_TOOL_SLUGS.findIndex(slug=>slug===seoSlug) : -1;
  return { language, choose: texts?.[0], download: texts?.[1], processing: texts?.[2], action: index >= 0 && language.code !== "en" ? (language.tools ?? draft)?.[index] : undefined };
}

// Translation preview catalog. Only entries with a title and eight tool labels
// have a published directory. Full tool UI localization is a separate release.
// Never add incomplete directories to the XML sitemap or hreflang clusters.
export type Language = { code: string; name: string; native: string; group: "in" | "global"; dir: "ltr" | "rtl"; title?: string; tools?: string[] };
export const LANGUAGE_CATALOG: Language[] = [
  {
    "code": "en",
    "name": "English",
    "native": "English",
    "group": "global",
    "dir": "ltr",
    "title": "Free online PDF tools",
    "tools": [
      "JPG to PDF",
      "PDF to Word",
      "PDF to JPG",
      "Merge PDF",
      "Word to PDF",
      "Excel to PDF",
      "Compress PDF",
      "Split PDF"
    ]
  },
  {
    "code": "hi",
    "name": "Hindi",
    "native": "हिन्दी",
    "group": "in",
    "dir": "ltr",
    "title": "मुफ़्त ऑनलाइन PDF टूल",
    "tools": [
      "JPG से PDF",
      "PDF से Word",
      "PDF से JPG",
      "PDF जोड़ें",
      "Word से PDF",
      "Excel से PDF",
      "PDF का आकार कम करें",
      "PDF विभाजित करें"
    ]
  },
  {
    "code": "mr",
    "name": "Marathi",
    "native": "मराठी",
    "group": "in",
    "dir": "ltr",
    "title": "मोफत ऑनलाइन PDF साधने",
    "tools": [
      "JPG ते PDF",
      "PDF ते Word",
      "PDF ते JPG",
      "PDF एकत्र करा",
      "Word ते PDF",
      "Excel ते PDF",
      "PDF चा आकार कमी करा",
      "PDF विभाजित करा"
    ]
  },
  {
    "code": "gu",
    "name": "Gujarati",
    "native": "ગુજરાતી",
    "group": "in",
    "dir": "ltr",
    "title": "મફત ઑનલાઇન PDF સાધનો",
    "tools": [
      "JPG થી PDF",
      "PDF થી Word",
      "PDF થી JPG",
      "PDF જોડો",
      "Word થી PDF",
      "Excel થી PDF",
      "PDF નું કદ ઘટાડો",
      "PDF વિભાજિત કરો"
    ]
  },
  {
    "code": "ta",
    "name": "Tamil",
    "native": "தமிழ்",
    "group": "in",
    "dir": "ltr",
    "title": "இலவச ஆன்லைன் PDF கருவிகள்",
    "tools": [
      "JPG இலிருந்து PDF",
      "PDF இலிருந்து Word",
      "PDF இலிருந்து JPG",
      "PDF கோப்புகளை இணைக்கவும்",
      "Word இலிருந்து PDF",
      "Excel இலிருந்து PDF",
      "PDF அளவைக் குறைக்கவும்",
      "PDF பிரிக்கவும்"
    ]
  },
  {
    "code": "te",
    "name": "Telugu",
    "native": "తెలుగు",
    "group": "in",
    "dir": "ltr",
    "title": "ఉచిత ఆన్‌లైన్ PDF సాధనాలు",
    "tools": [
      "JPG నుండి PDF",
      "PDF నుండి Word",
      "PDF నుండి JPG",
      "PDF ఫైళ్లను కలపండి",
      "Word నుండి PDF",
      "Excel నుండి PDF",
      "PDF పరిమాణాన్ని తగ్గించండి",
      "PDF విభజించండి"
    ]
  },
  {
    "code": "bn",
    "name": "Bengali",
    "native": "বাংলা",
    "group": "in",
    "dir": "ltr",
    "title": "বিনামূল্যের অনলাইন PDF টুল",
    "tools": [
      "JPG থেকে PDF",
      "PDF থেকে Word",
      "PDF থেকে JPG",
      "PDF একত্র করুন",
      "Word থেকে PDF",
      "Excel থেকে PDF",
      "PDF ছোট করুন",
      "PDF ভাগ করুন"
    ]
  },
  {
    "code": "kn",
    "name": "Kannada",
    "native": "ಕನ್ನಡ",
    "group": "in",
    "dir": "ltr",
    "title": "ಉಚಿತ ಆನ್‌ಲೈನ್ PDF ಸಾಧನಗಳು",
    "tools": [
      "JPG ನಿಂದ PDF",
      "PDF ನಿಂದ Word",
      "PDF ನಿಂದ JPG",
      "PDF ಸೇರಿಸಿ",
      "Word ನಿಂದ PDF",
      "Excel ನಿಂದ PDF",
      "PDF ಗಾತ್ರ ಕಡಿಮೆ ಮಾಡಿ",
      "PDF ವಿಭಜಿಸಿ"
    ]
  },
  {
    "code": "ml",
    "name": "Malayalam",
    "native": "മലയാളം",
    "group": "in",
    "dir": "ltr",
    "title": "സൗജന്യ ഓൺലൈൻ PDF ഉപകരണങ്ങൾ",
    "tools": [
      "JPG മുതൽ PDF വരെ",
      "PDF മുതൽ Word വരെ",
      "PDF മുതൽ JPG വരെ",
      "PDF ഒന്നിപ്പിക്കുക",
      "Word മുതൽ PDF വരെ",
      "Excel മുതൽ PDF വരെ",
      "PDF വലുപ്പം കുറയ്ക്കുക",
      "PDF വിഭജിക്കുക"
    ]
  },
  {
    "code": "pa",
    "name": "Punjabi",
    "native": "ਪੰਜਾਬੀ",
    "group": "in",
    "dir": "ltr",
    "title": "ਮੁਫ਼ਤ ਔਨਲਾਈਨ PDF ਟੂਲ",
    "tools": [
      "JPG ਤੋਂ PDF",
      "PDF ਤੋਂ Word",
      "PDF ਤੋਂ JPG",
      "PDF ਜੋੜੋ",
      "Word ਤੋਂ PDF",
      "Excel ਤੋਂ PDF",
      "PDF ਦਾ ਆਕਾਰ ਘਟਾਓ",
      "PDF ਵੰਡੋ"
    ]
  },
  {
    "code": "or",
    "name": "Odia",
    "native": "ଓଡ଼ିଆ",
    "group": "in",
    "dir": "ltr",
    "title": "ମାଗଣା ଅନଲାଇନ୍ PDF ଉପକରଣ",
    "tools": [
      "JPG ରୁ PDF",
      "PDF ରୁ Word",
      "PDF ରୁ JPG",
      "PDF ମିଶାନ୍ତୁ",
      "Word ରୁ PDF",
      "Excel ରୁ PDF",
      "PDF ଆକାର କମାନ୍ତୁ",
      "PDF ବିଭାଜନ କରନ୍ତୁ"
    ]
  },
  {
    "code": "as",
    "name": "Assamese",
    "native": "অসমীয়া",
    "group": "in",
    "dir": "ltr",
    "title": "বিনামূলীয়া অনলাইন PDF সঁজুলি",
    "tools": [
      "JPG ৰ পৰা PDF",
      "PDF ৰ পৰা Word",
      "PDF ৰ পৰা JPG",
      "PDF একত্ৰিত কৰক",
      "Word ৰ পৰা PDF",
      "Excel ৰ পৰা PDF",
      "PDF আকাৰ কমাওক",
      "PDF ভাগ কৰক"
    ]
  },
  {
    "code": "ur",
    "name": "Urdu",
    "native": "اردو",
    "group": "in",
    "dir": "rtl",
    "title": "مفت آن لائن PDF ٹولز",
    "tools": [
      "JPG سے PDF",
      "PDF سے Word",
      "PDF سے JPG",
      "PDF فائلیں ملائیں",
      "Word سے PDF",
      "Excel سے PDF",
      "PDF کا سائز کم کریں",
      "PDF تقسیم کریں"
    ]
  },
  {
    "code": "ne",
    "name": "Nepali",
    "native": "नेपाली",
    "group": "in",
    "dir": "ltr",
    "title": "निःशुल्क अनलाइन PDF उपकरणहरू",
    "tools": [
      "JPG बाट PDF",
      "PDF बाट Word",
      "PDF बाट JPG",
      "PDF जोड्नुहोस्",
      "Word बाट PDF",
      "Excel बाट PDF",
      "PDF को आकार घटाउनुहोस्",
      "PDF विभाजन गर्नुहोस्"
    ]
  },
  {
    "code": "sa",
    "name": "Sanskrit",
    "native": "संस्कृतम्",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "kok",
    "name": "Konkani",
    "native": "कोंकणी",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "ks",
    "name": "Kashmiri",
    "native": "کٲشُر",
    "group": "in",
    "dir": "rtl"
  },
  {
    "code": "sd",
    "name": "Sindhi",
    "native": "سنڌي",
    "group": "in",
    "dir": "rtl"
  },
  {
    "code": "doi",
    "name": "Dogri",
    "native": "डोगरी",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "mai",
    "name": "Maithili",
    "native": "मैथिली",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "brx",
    "name": "Bodo",
    "native": "बड़ो",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "sat",
    "name": "Santali",
    "native": "ᱥᱟᱱᱛᱟᱲᱤ",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "mni",
    "name": "Manipuri",
    "native": "ꯃꯤꯇꯩ ꯂꯣꯟ",
    "group": "in",
    "dir": "ltr"
  },
  {
    "code": "es",
    "name": "Spanish",
    "native": "Español",
    "group": "global",
    "dir": "ltr",
    "title": "Herramientas PDF gratuitas en línea",
    "tools": [
      "JPG a PDF",
      "PDF a Word",
      "PDF a JPG",
      "Unir PDF",
      "Word a PDF",
      "Excel a PDF",
      "Comprimir PDF",
      "Dividir PDF"
    ]
  },
  {
    "code": "pt",
    "name": "Portuguese",
    "native": "Português",
    "group": "global",
    "dir": "ltr",
    "title": "Ferramentas PDF gratuitas online",
    "tools": [
      "JPG para PDF",
      "PDF para Word",
      "PDF para JPG",
      "Juntar PDF",
      "Word para PDF",
      "Excel para PDF",
      "Comprimir PDF",
      "Dividir PDF"
    ]
  },
  {
    "code": "fr",
    "name": "French",
    "native": "Français",
    "group": "global",
    "dir": "ltr",
    "title": "Outils PDF gratuits en ligne",
    "tools": [
      "JPG en PDF",
      "PDF en Word",
      "PDF en JPG",
      "Fusionner PDF",
      "Word en PDF",
      "Excel en PDF",
      "Compresser PDF",
      "Diviser PDF"
    ]
  },
  {
    "code": "de",
    "name": "German",
    "native": "Deutsch",
    "group": "global",
    "dir": "ltr",
    "title": "Kostenlose PDF-Tools online",
    "tools": [
      "JPG in PDF",
      "PDF in Word",
      "PDF in JPG",
      "PDF zusammenfügen",
      "Word in PDF",
      "Excel in PDF",
      "PDF komprimieren",
      "PDF teilen"
    ]
  },
  {
    "code": "it",
    "name": "Italian",
    "native": "Italiano",
    "group": "global",
    "dir": "ltr",
    "title": "Strumenti PDF online gratuiti",
    "tools": [
      "JPG in PDF",
      "PDF in Word",
      "PDF in JPG",
      "Unire PDF",
      "Word in PDF",
      "Excel in PDF",
      "Comprimere PDF",
      "Dividere PDF"
    ]
  },
  {
    "code": "ar",
    "name": "Arabic",
    "native": "العربية",
    "group": "global",
    "dir": "rtl",
    "title": "أدوات PDF مجانية عبر الإنترنت",
    "tools": [
      "JPG إلى PDF",
      "PDF إلى Word",
      "PDF إلى JPG",
      "دمج PDF",
      "Word إلى PDF",
      "Excel إلى PDF",
      "ضغط PDF",
      "تقسيم PDF"
    ]
  },
  {
    "code": "id",
    "name": "Indonesian",
    "native": "Bahasa Indonesia",
    "group": "global",
    "dir": "ltr",
    "title": "Alat PDF online gratis",
    "tools": [
      "JPG ke PDF",
      "PDF ke Word",
      "PDF ke JPG",
      "Gabungkan PDF",
      "Word ke PDF",
      "Excel ke PDF",
      "Kompres PDF",
      "Pisahkan PDF"
    ]
  },
  {
    "code": "tr",
    "name": "Turkish",
    "native": "Türkçe",
    "group": "global",
    "dir": "ltr",
    "title": "Ücretsiz çevrimiçi PDF araçları",
    "tools": [
      "JPG'den PDF'ye",
      "PDF'den Word'e",
      "PDF'den JPG'ye",
      "PDF birleştir",
      "Word'den PDF'ye",
      "Excel'den PDF'ye",
      "PDF sıkıştır",
      "PDF böl"
    ]
  },
  {
    "code": "ru",
    "name": "Russian",
    "native": "Русский",
    "group": "global",
    "dir": "ltr",
    "title": "Бесплатные онлайн-инструменты PDF",
    "tools": [
      "JPG в PDF",
      "PDF в Word",
      "PDF в JPG",
      "Объединить PDF",
      "Word в PDF",
      "Excel в PDF",
      "Сжать PDF",
      "Разделить PDF"
    ]
  },
  {
    "code": "ja",
    "name": "Japanese",
    "native": "日本語",
    "group": "global",
    "dir": "ltr",
    "title": "無料オンラインPDFツール",
    "tools": [
      "JPGをPDFに変換",
      "PDFをWordに変換",
      "PDFをJPGに変換",
      "PDFを結合",
      "WordをPDFに変換",
      "ExcelをPDFに変換",
      "PDFを圧縮",
      "PDFを分割"
    ]
  },
  {
    "code": "ko",
    "name": "Korean",
    "native": "한국어",
    "group": "global",
    "dir": "ltr",
    "title": "무료 온라인 PDF 도구",
    "tools": [
      "JPG를 PDF로",
      "PDF를 Word로",
      "PDF를 JPG로",
      "PDF 병합",
      "Word를 PDF로",
      "Excel을 PDF로",
      "PDF 압축",
      "PDF 분할"
    ]
  },
  {
    "code": "zh-hans",
    "name": "Chinese (Simplified)",
    "native": "简体中文",
    "group": "global",
    "dir": "ltr",
    "title": "免费在线 PDF 工具",
    "tools": [
      "JPG 转 PDF",
      "PDF 转 Word",
      "PDF 转 JPG",
      "合并 PDF",
      "Word 转 PDF",
      "Excel 转 PDF",
      "压缩 PDF",
      "拆分 PDF"
    ]
  },
  {
    "code": "zh-hant",
    "name": "Chinese (Traditional)",
    "native": "繁體中文",
    "group": "global",
    "dir": "ltr",
    "title": "免費線上 PDF 工具",
    "tools": [
      "JPG 轉 PDF",
      "PDF 轉 Word",
      "PDF 轉 JPG",
      "合併 PDF",
      "Word 轉 PDF",
      "Excel 轉 PDF",
      "壓縮 PDF",
      "分割 PDF"
    ]
  },
  {
    "code": "vi",
    "name": "Vietnamese",
    "native": "Tiếng Việt",
    "group": "global",
    "dir": "ltr",
    "title": "Công cụ PDF trực tuyến miễn phí",
    "tools": [
      "JPG sang PDF",
      "PDF sang Word",
      "PDF sang JPG",
      "Gộp PDF",
      "Word sang PDF",
      "Excel sang PDF",
      "Nén PDF",
      "Tách PDF"
    ]
  },
  {
    "code": "th",
    "name": "Thai",
    "native": "ไทย",
    "group": "global",
    "dir": "ltr",
    "title": "เครื่องมือ PDF ออนไลน์ฟรี",
    "tools": [
      "JPG เป็น PDF",
      "PDF เป็น Word",
      "PDF เป็น JPG",
      "รวม PDF",
      "Word เป็น PDF",
      "Excel เป็น PDF",
      "บีบอัด PDF",
      "แยก PDF"
    ]
  },
  {
    "code": "pl",
    "name": "Polish",
    "native": "Polski",
    "group": "global",
    "dir": "ltr",
    "title": "Darmowe narzędzia PDF online",
    "tools": [
      "JPG na PDF",
      "PDF na Word",
      "PDF na JPG",
      "Połącz PDF",
      "Word na PDF",
      "Excel na PDF",
      "Kompresuj PDF",
      "Podziel PDF"
    ]
  },
  {
    "code": "nl",
    "name": "Dutch",
    "native": "Nederlands",
    "group": "global",
    "dir": "ltr",
    "title": "Gratis online PDF-tools",
    "tools": [
      "JPG naar PDF",
      "PDF naar Word",
      "PDF naar JPG",
      "PDF samenvoegen",
      "Word naar PDF",
      "Excel naar PDF",
      "PDF comprimeren",
      "PDF splitsen"
    ]
  },
  {
    "code": "uk",
    "name": "Ukrainian",
    "native": "Українська",
    "group": "global",
    "dir": "ltr",
    "title": "Безкоштовні онлайн-інструменти PDF",
    "tools": [
      "JPG у PDF",
      "PDF у Word",
      "PDF у JPG",
      "Об'єднати PDF",
      "Word у PDF",
      "Excel у PDF",
      "Стиснути PDF",
      "Розділити PDF"
    ]
  },
  {
    "code": "fa",
    "name": "Persian",
    "native": "فارسی",
    "group": "global",
    "dir": "rtl",
    "title": "ابزارهای رایگان آنلاین PDF",
    "tools": [
      "JPG به PDF",
      "PDF به Word",
      "PDF به JPG",
      "ادغام PDF",
      "Word به PDF",
      "Excel به PDF",
      "فشرده‌سازی PDF",
      "تقسیم PDF"
    ]
  },
  {
    "code": "he",
    "name": "Hebrew",
    "native": "עברית",
    "group": "global",
    "dir": "rtl",
    "title": "כלי PDF מקוונים בחינם",
    "tools": [
      "JPG ל-PDF",
      "PDF ל-Word",
      "PDF ל-JPG",
      "מיזוג PDF",
      "Word ל-PDF",
      "Excel ל-PDF",
      "דחיסת PDF",
      "פיצול PDF"
    ]
  },
  {
    "code": "ms",
    "name": "Malay",
    "native": "Bahasa Melayu",
    "group": "global",
    "dir": "ltr",
    "title": "Alat PDF dalam talian percuma",
    "tools": [
      "JPG ke PDF",
      "PDF ke Word",
      "PDF ke JPG",
      "Gabung PDF",
      "Word ke PDF",
      "Excel ke PDF",
      "Mampatkan PDF",
      "Pisahkan PDF"
    ]
  },
  {
    "code": "fil",
    "name": "Filipino",
    "native": "Filipino",
    "group": "global",
    "dir": "ltr",
    "title": "Libreng online na mga tool para sa PDF",
    "tools": [
      "JPG sa PDF",
      "PDF sa Word",
      "PDF sa JPG",
      "Pagsamahin ang PDF",
      "Word sa PDF",
      "Excel sa PDF",
      "Paliitin ang PDF",
      "Hatiin ang PDF"
    ]
  },
  {
    "code": "ro",
    "name": "Romanian",
    "native": "Română",
    "group": "global",
    "dir": "ltr",
    "title": "Instrumente PDF online gratuite",
    "tools": [
      "JPG în PDF",
      "PDF în Word",
      "PDF în JPG",
      "Combină PDF",
      "Word în PDF",
      "Excel în PDF",
      "Comprimă PDF",
      "Separă PDF"
    ]
  },
  {
    "code": "el",
    "name": "Greek",
    "native": "Ελληνικά",
    "group": "global",
    "dir": "ltr",
    "title": "Δωρεάν online εργαλεία PDF",
    "tools": [
      "JPG σε PDF",
      "PDF σε Word",
      "PDF σε JPG",
      "Συγχώνευση PDF",
      "Word σε PDF",
      "Excel σε PDF",
      "Συμπίεση PDF",
      "Διαχωρισμός PDF"
    ]
  },
  {
    "code": "cs",
    "name": "Czech",
    "native": "Čeština",
    "group": "global",
    "dir": "ltr",
    "title": "Bezplatné online nástroje PDF",
    "tools": [
      "JPG do PDF",
      "PDF do Wordu",
      "PDF do JPG",
      "Sloučit PDF",
      "Word do PDF",
      "Excel do PDF",
      "Komprimovat PDF",
      "Rozdělit PDF"
    ]
  },
  {
    "code": "hu",
    "name": "Hungarian",
    "native": "Magyar",
    "group": "global",
    "dir": "ltr",
    "title": "Ingyenes online PDF-eszközök",
    "tools": [
      "JPG-ből PDF",
      "PDF-ből Word",
      "PDF-ből JPG",
      "PDF egyesítése",
      "Wordből PDF",
      "Excelből PDF",
      "PDF tömörítése",
      "PDF felosztása"
    ]
  },
  {
    "code": "sv",
    "name": "Swedish",
    "native": "Svenska",
    "group": "global",
    "dir": "ltr",
    "title": "Gratis PDF-verktyg online",
    "tools": [
      "JPG till PDF",
      "PDF till Word",
      "PDF till JPG",
      "Slå ihop PDF",
      "Word till PDF",
      "Excel till PDF",
      "Komprimera PDF",
      "Dela PDF"
    ]
  },
  {
    "code": "da",
    "name": "Danish",
    "native": "Dansk",
    "group": "global",
    "dir": "ltr",
    "title": "Gratis PDF-værktøjer online",
    "tools": [
      "JPG til PDF",
      "PDF til Word",
      "PDF til JPG",
      "Flet PDF",
      "Word til PDF",
      "Excel til PDF",
      "Komprimer PDF",
      "Opdel PDF"
    ]
  },
  {
    "code": "nb",
    "name": "Norwegian",
    "native": "Norsk bokmål",
    "group": "global",
    "dir": "ltr",
    "title": "Gratis PDF-verktøy på nett",
    "tools": [
      "JPG til PDF",
      "PDF til Word",
      "PDF til JPG",
      "Slå sammen PDF",
      "Word til PDF",
      "Excel til PDF",
      "Komprimer PDF",
      "Del PDF"
    ]
  },
  {
    "code": "fi",
    "name": "Finnish",
    "native": "Suomi",
    "group": "global",
    "dir": "ltr",
    "title": "Ilmaiset PDF-työkalut verkossa",
    "tools": [
      "JPG PDF:ksi",
      "PDF Wordiksi",
      "PDF JPG:ksi",
      "Yhdistä PDF",
      "Word PDF:ksi",
      "Excel PDF:ksi",
      "Pakkaa PDF",
      "Jaa PDF"
    ]
  },
  {
    "code": "sk",
    "name": "Slovak",
    "native": "Slovenčina",
    "group": "global",
    "dir": "ltr",
    "title": "Bezplatné online nástroje PDF",
    "tools": [
      "JPG do PDF",
      "PDF do Wordu",
      "PDF do JPG",
      "Zlúčiť PDF",
      "Word do PDF",
      "Excel do PDF",
      "Komprimovať PDF",
      "Rozdeliť PDF"
    ]
  },
  {
    "code": "bg",
    "name": "Bulgarian",
    "native": "Български",
    "group": "global",
    "dir": "ltr",
    "title": "Безплатни онлайн PDF инструменти",
    "tools": [
      "JPG в PDF",
      "PDF в Word",
      "PDF в JPG",
      "Обединяване на PDF",
      "Word в PDF",
      "Excel в PDF",
      "Компресиране на PDF",
      "Разделяне на PDF"
    ]
  },
  {
    "code": "hr",
    "name": "Croatian",
    "native": "Hrvatski",
    "group": "global",
    "dir": "ltr",
    "title": "Besplatni mrežni PDF alati",
    "tools": [
      "JPG u PDF",
      "PDF u Word",
      "PDF u JPG",
      "Spoji PDF",
      "Word u PDF",
      "Excel u PDF",
      "Komprimiraj PDF",
      "Podijeli PDF"
    ]
  },
  {
    "code": "sr",
    "name": "Serbian",
    "native": "Српски",
    "group": "global",
    "dir": "ltr",
    "title": "Бесплатни онлајн PDF алати",
    "tools": [
      "JPG у PDF",
      "PDF у Word",
      "PDF у JPG",
      "Споји PDF",
      "Word у PDF",
      "Excel у PDF",
      "Компримуј PDF",
      "Подели PDF"
    ]
  },
  {
    "code": "sw",
    "name": "Swahili",
    "native": "Kiswahili",
    "group": "global",
    "dir": "ltr",
    "title": "Zana za PDF mtandaoni bila malipo",
    "tools": [
      "JPG kuwa PDF",
      "PDF kuwa Word",
      "PDF kuwa JPG",
      "Unganisha PDF",
      "Word kuwa PDF",
      "Excel kuwa PDF",
      "Punguza ukubwa wa PDF",
      "Gawanya PDF"
    ]
  },
  {
    "code": "af",
    "name": "Afrikaans",
    "native": "Afrikaans",
    "group": "global",
    "dir": "ltr",
    "title": "Gratis aanlyn PDF-gereedskap",
    "tools": [
      "JPG na PDF",
      "PDF na Word",
      "PDF na JPG",
      "Voeg PDF saam",
      "Word na PDF",
      "Excel na PDF",
      "Verklein PDF",
      "Verdeel PDF"
    ]
  },
  {
    "code": "ca",
    "name": "Catalan",
    "native": "Català",
    "group": "global",
    "dir": "ltr",
    "title": "Eines PDF gratuïtes en línia",
    "tools": [
      "JPG a PDF",
      "PDF a Word",
      "PDF a JPG",
      "Unir PDF",
      "Word a PDF",
      "Excel a PDF",
      "Comprimir PDF",
      "Dividir PDF"
    ]
  },
  {
    "code": "lt",
    "name": "Lithuanian",
    "native": "Lietuvių",
    "group": "global",
    "dir": "ltr",
    "title": "Nemokami PDF įrankiai internete",
    "tools": [
      "JPG į PDF",
      "PDF į Word",
      "PDF į JPG",
      "Sujungti PDF",
      "Word į PDF",
      "Excel į PDF",
      "Suspausti PDF",
      "Padalyti PDF"
    ]
  },
  {
    "code": "lv",
    "name": "Latvian",
    "native": "Latviešu",
    "group": "global",
    "dir": "ltr",
    "title": "Bezmaksas PDF rīki tiešsaistē",
    "tools": [
      "JPG uz PDF",
      "PDF uz Word",
      "PDF uz JPG",
      "Apvienot PDF",
      "Word uz PDF",
      "Excel uz PDF",
      "Saspiest PDF",
      "Sadalīt PDF"
    ]
  },
  {
    "code": "et",
    "name": "Estonian",
    "native": "Eesti",
    "group": "global",
    "dir": "ltr",
    "title": "Tasuta veebipõhised PDF-tööriistad",
    "tools": [
      "JPG PDF-iks",
      "PDF Wordiks",
      "PDF JPG-ks",
      "Ühenda PDF",
      "Word PDF-iks",
      "Excel PDF-iks",
      "Tihenda PDF",
      "Jaga PDF"
    ]
  },
  {
    "code": "sl",
    "name": "Slovenian",
    "native": "Slovenščina",
    "group": "global",
    "dir": "ltr",
    "title": "Brezplačna spletna orodja PDF",
    "tools": [
      "JPG v PDF",
      "PDF v Word",
      "PDF v JPG",
      "Združi PDF",
      "Word v PDF",
      "Excel v PDF",
      "Stisni PDF",
      "Razdeli PDF"
    ]
  },
  {
    "code": "az",
    "name": "Azerbaijani",
    "native": "Azərbaycan dili",
    "group": "global",
    "dir": "ltr",
    "title": "Pulsuz onlayn PDF alətləri",
    "tools": [
      "JPG-dən PDF-ə",
      "PDF-dən Word-ə",
      "PDF-dən JPG-yə",
      "PDF birləşdir",
      "Word-dən PDF-ə",
      "Excel-dən PDF-ə",
      "PDF sıxışdır",
      "PDF böl"
    ]
  },
  {
    "code": "uz",
    "name": "Uzbek",
    "native": "O‘zbekcha",
    "group": "global",
    "dir": "ltr",
    "title": "Bepul onlayn PDF vositalari",
    "tools": [
      "JPG dan PDF ga",
      "PDF dan Word ga",
      "PDF dan JPG ga",
      "PDF birlashtirish",
      "Word dan PDF ga",
      "Excel dan PDF ga",
      "PDF siqish",
      "PDF bo‘lish"
    ]
  },
  {
    "code": "kk",
    "name": "Kazakh",
    "native": "Қазақша",
    "group": "global",
    "dir": "ltr",
    "title": "Тегін онлайн PDF құралдары",
    "tools": [
      "JPG-ден PDF-ке",
      "PDF-тен Word-қа",
      "PDF-тен JPG-ге",
      "PDF біріктіру",
      "Word-тан PDF-ке",
      "Excel-ден PDF-ке",
      "PDF сығу",
      "PDF бөлу"
    ]
  },
  {
    "code": "ka",
    "name": "Georgian",
    "native": "ქართული",
    "group": "global",
    "dir": "ltr",
    "title": "უფასო ონლაინ PDF ხელსაწყოები",
    "tools": [
      "JPG-დან PDF-ში",
      "PDF-დან Word-ში",
      "PDF-დან JPG-ში",
      "PDF გაერთიანება",
      "Word-დან PDF-ში",
      "Excel-დან PDF-ში",
      "PDF შეკუმშვა",
      "PDF გაყოფა"
    ]
  },
  {
    "code": "hy",
    "name": "Armenian",
    "native": "Հայերեն",
    "group": "global",
    "dir": "ltr",
    "title": "Անվճար առցանց PDF գործիքներ",
    "tools": [
      "JPG-ից PDF",
      "PDF-ից Word",
      "PDF-ից JPG",
      "Միավորել PDF",
      "Word-ից PDF",
      "Excel-ից PDF",
      "Սեղմել PDF",
      "Բաժանել PDF"
    ]
  },
  {
    "code": "si",
    "name": "Sinhala",
    "native": "සිංහල",
    "group": "global",
    "dir": "ltr",
    "title": "නොමිලේ මාර්ගගත PDF මෙවලම්",
    "tools": [
      "JPG සිට PDF",
      "PDF සිට Word",
      "PDF සිට JPG",
      "PDF ඒකාබද්ධ කරන්න",
      "Word සිට PDF",
      "Excel සිට PDF",
      "PDF ප්‍රමාණය අඩු කරන්න",
      "PDF වෙන් කරන්න"
    ]
  },
  {
    "code": "my",
    "name": "Burmese",
    "native": "မြန်မာ",
    "group": "global",
    "dir": "ltr",
    "title": "အခမဲ့ အွန်လိုင်း PDF ကိရိယာများ",
    "tools": [
      "JPG မှ PDF",
      "PDF မှ Word",
      "PDF မှ JPG",
      "PDF ပေါင်းစည်းရန်",
      "Word မှ PDF",
      "Excel မှ PDF",
      "PDF အရွယ်အစား လျှော့ရန်",
      "PDF ခွဲရန်"
    ]
  },
  {
    "code": "km",
    "name": "Khmer",
    "native": "ខ្មែរ",
    "group": "global",
    "dir": "ltr",
    "title": "ឧបករណ៍ PDF អនឡាញឥតគិតថ្លៃ",
    "tools": [
      "JPG ទៅ PDF",
      "PDF ទៅ Word",
      "PDF ទៅ JPG",
      "បញ្ចូល PDF",
      "Word ទៅ PDF",
      "Excel ទៅ PDF",
      "បង្រួម PDF",
      "បំបែក PDF"
    ]
  },
  {
    "code": "am",
    "name": "Amharic",
    "native": "አማርኛ",
    "group": "global",
    "dir": "ltr",
    "title": "ነፃ የመስመር ላይ PDF መሣሪያዎች",
    "tools": [
      "JPG ወደ PDF",
      "PDF ወደ Word",
      "PDF ወደ JPG",
      "PDF አዋህድ",
      "Word ወደ PDF",
      "Excel ወደ PDF",
      "PDF መጠን ቀንስ",
      "PDF ከፋፍል"
    ]
  }
];
export const LOCALIZED_TOOL_SLUGS = ["jpg-to-pdf","pdf-to-word","pdf-to-jpg","merge-pdf","word-to-pdf","excel-to-pdf","compress-pdf","split-pdf"] as const;
export function getLanguage(code: string) { return LANGUAGE_CATALOG.find(language => language.code === code); }
export function getPublishedLanguage(code: string) { const language = getLanguage(code); return language?.title && language.tools?.length === LOCALIZED_TOOL_SLUGS.length ? language : undefined; }
export const LANGUAGE_STORAGE_KEY = "lazy-pdf-language";

export const LANGUAGE_CHANGE_EVENT = "lazy-pdf-language-change";

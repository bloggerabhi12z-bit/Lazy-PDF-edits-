import { useEffect } from "react";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { LANGUAGE_STORAGE_KEY, LOCALIZED_TOOL_SLUGS, type Language } from "@/lib/languages";
import { getToolBySeoSlug } from "@/lib/tools-registry";

const notices: Record<string,string> = {
  "hi": "भाषा पूर्वावलोकन: टूल के नाम और मुख्य बटन अनुवादित हैं। विस्तृत सेटिंग्स, त्रुटि संदेश और सहायता अभी अंग्रेज़ी में हैं।",
  "mr": "भाषा पूर्वावलोकन: साधनांची नावे आणि मुख्य बटणे अनुवादित आहेत. प्रगत सेटिंग्ज, त्रुटी संदेश आणि मदत सध्या इंग्रजीत आहेत.",
  "gu": "ભાષાનું પૂર્વાવલોકન: સાધનોનાં નામ અને મુખ્ય બટનોનું ભાષાંતર થયેલું છે. વિગતવાર સેટિંગ્સ, ભૂલ સંદેશા અને મદદ હજુ અંગ્રેજીમાં છે.",
  "ta": "மொழி முன்னோட்டம்: கருவிப் பெயர்களும் முக்கிய பொத்தான்களும் மொழிபெயர்க்கப்பட்டுள்ளன. மேம்பட்ட அமைப்புகள், பிழை செய்திகள் மற்றும் உதவி தற்போது ஆங்கிலத்தில் உள்ளன.",
  "te": "భాషా ప్రివ్యూ: సాధనాల పేర్లు, ప్రధాన బటన్‌లు అనువదించబడ్డాయి. అధునాతన సెట్టింగ్‌లు, లోప సందేశాలు మరియు సహాయం ప్రస్తుతం ఆంగ్లంలో ఉన్నాయి.",
  "bn": "ভাষার প্রিভিউ: টুলের নাম এবং প্রধান বোতাম অনূদিত হয়েছে। উন্নত সেটিংস, ত্রুটির বার্তা ও সহায়তা এখনো ইংরেজিতে আছে।",
  "es": "Vista previa de idioma: los nombres de las herramientas y los botones principales están traducidos. Los ajustes avanzados, los errores y la ayuda siguen en inglés.",
  "pt": "Prévia do idioma: os nomes das ferramentas e os botões principais estão traduzidos. As configurações avançadas, mensagens de erro e ajuda ainda estão em inglês.",
  "fr": "Aperçu de la langue : les noms des outils et les boutons principaux sont traduits. Les paramètres avancés, les erreurs et l’aide restent en anglais.",
  "de": "Sprachvorschau: Werkzeugnamen und wichtige Schaltflächen sind übersetzt. Erweiterte Einstellungen, Fehlermeldungen und Hilfe sind noch auf Englisch.",
  "it": "Anteprima della lingua: i nomi degli strumenti e i pulsanti principali sono tradotti. Impostazioni avanzate, errori e guida sono ancora in inglese.",
  "ar": "معاينة اللغة: تمت ترجمة أسماء الأدوات والأزرار الرئيسية. الإعدادات المتقدمة ورسائل الأخطاء والمساعدة لا تزال باللغة الإنجليزية.",
  "ur": "زبان کا پیش منظر: ٹولز کے نام اور اہم بٹن ترجمہ ہو چکے ہیں۔ تفصیلی ترتیبات، خرابی کے پیغامات اور مدد ابھی انگریزی میں ہیں۔",
  "ru": "Предварительная версия языка: названия инструментов и основные кнопки переведены. Дополнительные настройки, сообщения об ошибках и справка пока на английском.",
  "ja": "言語プレビュー：ツール名と主なボタンは翻訳されています。詳細設定、エラーメッセージ、ヘルプは現在英語です。",
  "ko": "언어 미리보기: 도구 이름과 주요 버튼이 번역되었습니다. 고급 설정, 오류 메시지 및 도움말은 아직 영어로 제공됩니다.",
  "zh-hans": "语言预览：工具名称和主要按钮已翻译。高级设置、错误消息和帮助目前仍为英文。",
  "zh-hant": "語言預覽：工具名稱與主要按鈕已翻譯。進階設定、錯誤訊息及說明目前仍為英文。",
  "id": "Pratinjau bahasa: nama alat dan tombol utama sudah diterjemahkan. Pengaturan lanjutan, pesan kesalahan, dan bantuan masih dalam bahasa Inggris.",
  "tr": "Dil önizlemesi: araç adları ve ana düğmeler çevrildi. Gelişmiş ayarlar, hata mesajları ve yardım hâlâ İngilizce."
};

export function LocalizedDirectory({language}: {language:Language}) {
  useEffect(() => { try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language.code); } catch { /* optional preference */ } }, [language.code]);
  return <div className="min-h-screen"><Header/>
    <main lang={language.code} dir={language.dir} className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-center font-display text-3xl font-semibold sm:text-5xl">{language.title}</h1>
      <p lang={notices[language.code] ? language.code : "en"} dir={notices[language.code] ? language.dir : "ltr"} className="mx-auto mt-4 max-w-2xl rounded-xl border border-border bg-secondary/40 p-3 text-center text-sm text-muted-foreground">{notices[language.code] ?? "Language preview: tool names and key buttons are translated. Advanced settings, error messages and detailed help are currently in English."}</p>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">{LOCALIZED_TOOL_SLUGS.map((slug,i)=>{const tool=getToolBySeoSlug(slug); if (!tool || tool.status!=="ready") return null; return <a href={"/"+slug} key={slug} className="flex min-h-36 flex-col gap-3 rounded-xl border border-border bg-card p-4 hover:border-signal focus-visible:outline-2"><tool.icon aria-hidden="true" className="h-8 w-8 text-signal"/><h2 className="text-lg font-semibold">{language.tools?.[i]}</h2><span lang="en" dir="ltr" className="text-xs text-muted-foreground">{tool.name}</span></a>})}</div>
      <a href={"/blog/lazy-pdf-guide-"+language.code} lang={language.code} dir={language.dir} className="mt-7 mr-3 inline-flex rounded-lg border border-border px-4 py-3 text-sm font-semibold hover:bg-secondary">LazyPDF · {language.native}</a>
      <a href="/tools" lang="en" dir="ltr" className="mt-7 inline-flex rounded-lg border border-border px-4 py-3 text-sm hover:bg-secondary">All tools (English)</a>
    </main><Footer/></div>
}

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePreferredLanguage } from "./use-tool-language";
import { DRAFT_TOOL_COPY } from "./draft-tool-copy";
import { LOCALIZED_TOOL_SLUGS } from "./languages";

type TranslatorInstance = { translate(text: string): Promise<string>; destroy(): void };
type TranslatorFactory = {
  availability(options: {sourceLanguage:string;targetLanguage:string}): Promise<string>;
  create(options: {sourceLanguage:string;targetLanguage:string}): Promise<TranslatorInstance>;
};
type Status = "off"|"checking"|"ready"|"downloadable"|"working"|"unsupported"|"error"|"active";
type CopyContext = { code:string; lookup:(source:string)=>string; request:(source:string)=>void; status:Status; enable:()=>void };
const Context = createContext<CopyContext>({code:"en",lookup:s=>s,request:()=>{},status:"off",enable:()=>{}});
function browserTranslator(): TranslatorFactory|undefined {
  return (globalThis as typeof globalThis & { Translator?: TranslatorFactory }).Translator;
}
const englishToolNames = ["JPG to PDF","PDF to Word","PDF to JPG","Merge PDF","Word to PDF","Excel to PDF","Compress PDF","Split PDF"];
export function SiteCopyProvider({children}:{children:ReactNode}) {
  const language=usePreferredLanguage();
  const [status,setStatus]=useState<Status>("off");
  const [translation,setTranslation]=useState<{code:string;values:Record<string,string>}>({code:"en",values:{}});
  const instance=useRef<TranslatorInstance|null>(null);
  const queue=useRef(new Set<string>());
  const busy=useRef(false);
  const generation=useRef(0);
  const cache=useRef<Record<string,string>>({});
  const [dictionaries,setDictionaries]=useState<{shared:typeof import("./shared-language-copy");extra:typeof import("./extra-language-copy")}|null>(null);
  useEffect(()=>{
    if(language.code==="en"||dictionaries)return;
    let active=true;
    Promise.all([import("./shared-language-copy"),import("./extra-language-copy")]).then(([shared,extra])=>{if(active)setDictionaries({shared,extra});}).catch(()=>{/* Core language labels and English remain available. */});
    return()=>{active=false;};
  },[language.code,dictionaries]);
  const staticCopy=useMemo(()=>{
    const map:Record<string,string>=Object.create(null);
    const shared=dictionaries?.shared, detailed=dictionaries?.extra;
    const row=shared?.SHARED_COPY[language.code];
    if(row&&shared)shared.SHARED_KEYS.forEach((key,i)=>{if(row[i])map[key]=row[i]});
    const extra=detailed?.EXTRA_COPY[language.code];
    if(extra&&detailed)detailed.EXTRA_KEYS.forEach((key,i)=>{if(extra[i])map[key]=extra[i]});
    if(detailed&&(language.code==="mr"||language.code==="hi")){
      const column=language.code==="mr"?0:1;
      for(const [key,values] of Object.entries(detailed.WORKFLOW_COPY))map[key]=values[column];
    }
    const toolNames=language.tools ?? DRAFT_TOOL_COPY[language.code];
    if(toolNames && toolNames.length>=LOCALIZED_TOOL_SLUGS.length)englishToolNames.forEach((key,i)=>{map[key]=toolNames[i]});
    if(language.title)map["Free online PDF tools"]=language.title;
    if(map["FAQ"])map["Frequently asked questions"]=map["FAQ"];
    if(map["All tools"])map["Browse all tools"]=map["All tools"];
    return map;
  },[language,dictionaries]);
  useEffect(()=>{
    const token=++generation.current;
    instance.current?.destroy();instance.current=null;queue.current.clear();cache.current=Object.create(null);busy.current=false;setTranslation({code:language.code,values:{}});
    const api=browserTranslator();
    if(language.code==="en"){setStatus("off");return;}
    if(!api){setStatus("unsupported");return;}
    setStatus("checking");
    api.availability({sourceLanguage:"en",targetLanguage:language.code}).then(value=>{
      if(token!==generation.current)return;
      setStatus(value==="available"?"ready":value==="downloadable"||value==="downloading"?"downloadable":"unsupported");
    }).catch(()=>{if(token===generation.current)setStatus("unsupported")});
    return ()=>{generation.current++;instance.current?.destroy();instance.current=null;};
  },[language.code]);
  async function enable(){
    const api=browserTranslator();if(!api||language.code==="en"||instance.current||status==="working")return;
    const token=generation.current;
    setStatus("working");
    try{
      // Only created following an explicit click. The browser may download a local model.
      const next=await api.create({sourceLanguage:"en",targetLanguage:language.code});
      if(token!==generation.current){next.destroy();return;}
      instance.current=next;setStatus("active");void drain(token);
    }catch{if(token===generation.current)setStatus("error");}
  }
  async function drain(token:number){
    if(busy.current||!instance.current)return;
    busy.current=true;
    try{
      while(queue.current.size&&token===generation.current&&instance.current){
        const source=queue.current.values().next().value as string;
        queue.current.delete(source);
        try{
          const value=await instance.current.translate(source);
          if(token!==generation.current)return;
          // Render as plain text only; never insert model-produced HTML.
          if(value?.trim()){cache.current[source]=value;setTranslation(old=>({code:language.code,values:{...(old.code===language.code?old.values:{}),[source]:value}}));}
        }catch{/* keep English on failure */}
      }
    }finally{if(token===generation.current)busy.current=false;}
  }
  function request(source:string){
    if(typeof source!=="string"||language.code==="en"||!source.trim()||source.length>5000||staticCopy[source]||cache.current[source])return;
    // This interface is only for developer-authored copy. Never pass uploaded
    // documents, filenames, passwords, account data, input text or raw errors.
    queue.current.add(source);if(instance.current)void drain(generation.current);
  }
  const value={code:language.code,status,enable,request,lookup:(source:string)=>staticCopy[source]??(translation.code===language.code?(Object.hasOwn(translation.values,source)?translation.values[source]:undefined):undefined)??source};
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useSiteCopy(){return useContext(Context)}
/** Use only with developer-authored, public website strings. */
export function SiteText({source}:{source:string}){
  const {lookup,request,code,status}=useSiteCopy();
  useEffect(()=>{request(source)},[source,code,status]);
  const value=lookup(source);
  return value===source?<>{source}</>:<span lang={code} dir="auto">{value}</span>;
}
/** For string-valued attributes, use a source list known at authoring time. */
export function useSiteStrings(sources:readonly string[]){
  const {lookup,request,code,status}=useSiteCopy();
  const key=JSON.stringify(sources);
  useEffect(()=>{for(const source of sources)request(source)},[key,code,status]);
  return lookup;
}
export function LocalTranslationControl(){
  const {code,status,enable}=useSiteCopy();
  if(code==="en")return null;
  if(status==="unsupported")return <p className="text-xs text-muted-foreground">On-device translation is not supported for this language or browser. Available static translations are still used.</p>;
  if(status==="checking")return <p className="text-xs text-muted-foreground">Checking on-device translation support…</p>;
  if(status==="active")return <p className="text-xs text-muted-foreground">On-device translation is enabled. Untranslated text falls back to English.</p>;
  if(status==="working")return <p role="status" className="text-xs text-muted-foreground">Preparing the local translation model…</p>;
  return <div className="space-y-1"><button type="button" onClick={enable} className="rounded-md border border-border px-2 py-1.5 text-xs font-semibold hover:bg-secondary">Enable on-device translation of website text</button><p className="text-xs text-muted-foreground">{status==="error"?"Translation could not start. Try again or use English.":"Optional: the browser may download a language model. Document contents are never passed to it."}</p></div>;
}

import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { transformSiteText } from "../build/site-copy-plugin.ts";
import { LANGUAGE_CATALOG } from "../src/lib/languages.ts";
import { SHARED_KEYS, SHARED_COPY } from "../src/lib/shared-language-copy.ts";
async function walk(dir:string):Promise<string[]> {
  const entries=await readdir(dir,{withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):Promise.resolve([join(dir,e.name)])))).flat();
}
const messages=new Map<string,Set<string>>();
for(const file of await walk("src")){
  if(!/\.tsx$/.test(file)||!/(?:routes|components)\//.test(file))continue;
  const source=await readFile(file,"utf8");
  const found=transformSiteText(source,file).messages;
  for(const m of found){if(!messages.has(m))messages.set(m,new Set());messages.get(m)!.add(file);}
}
const report={sourceMessages:[...messages].sort(([a],[b])=>a.localeCompare(b)).map(([source,files])=>({source,files:[...files]})),locales:LANGUAGE_CATALOG.map(l=>({code:l.code,staticSharedLabels:SHARED_COPY[l.code]?.length??(l.code==="en"?SHARED_KEYS.length:0),fullCoverageVerified:false}))};
await writeFile("localization-coverage.json",JSON.stringify(report,null,2)+"\n");
console.log("Extracted "+messages.size+" static JSX messages. Dynamic metadata, interpolated text and Markdown require separate review; no locale is marked fully verified.");

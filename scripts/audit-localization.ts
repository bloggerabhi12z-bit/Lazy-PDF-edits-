import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import ts from "typescript";
import { transformSiteText } from "../build/site-copy-plugin.ts";
import { LANGUAGE_CATALOG } from "../src/lib/languages.ts";
import { SHARED_KEYS, SHARED_COPY } from "../src/lib/shared-language-copy.ts";
async function walk(dir:string):Promise<string[]> {
  const entries=await readdir(dir,{withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):Promise.resolve([join(dir,e.name)])))).flat();
}
const messages=new Map<string,Set<string>>();
for(const file of await walk("src")){
  if(!/\.tsx?$/.test(file))continue;
  const source=await readFile(file,"utf8");
  const found=new Set(/\.tsx$/.test(file)?transformSiteText(source,file).messages:[]);
  const sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,/\.tsx$/.test(file)?ts.ScriptKind.TSX:ts.ScriptKind.TS);
  const contentFile=/(?:company-page-content|tool-seo|tools-registry|blog-data)\.ts$/.test(file);
  const candidate=(value:string)=>{if(/[A-Za-z]{2}/.test(value)&&value.trim().length>2)found.add(value)};
  function visit(node:ts.Node){
    if(ts.isJsxAttribute(node)&&["aria-label","placeholder","title","alt","hint"].includes(node.name.getText(sf))&&node.initializer&&ts.isStringLiteral(node.initializer))candidate(node.initializer.text);
    if(ts.isCallExpression(node)&&/^(?:toast\.(?:success|error|info|warning)|setProgress)$/.test(node.expression.getText(sf))&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0]))candidate(node.arguments[0].text);
    if(contentFile&&(ts.isStringLiteral(node)||ts.isNoSubstitutionTemplateLiteral(node)))candidate(node.text);
    ts.forEachChild(node,visit);
  }
  visit(sf);
  for(const m of found){if(!messages.has(m))messages.set(m,new Set());messages.get(m)!.add(file);}
}
const report={sourceMessages:[...messages].sort(([a],[b])=>a.localeCompare(b)).map(([source,files])=>({source,files:[...files]})),locales:LANGUAGE_CATALOG.map(l=>({code:l.code,staticSharedLabels:SHARED_COPY[l.code]?.length??(l.code==="en"?SHARED_KEYS.length:0),fullCoverageVerified:false}))};
await writeFile("localization-coverage.json",JSON.stringify(report,null,2)+"\n");
console.log("Extracted "+messages.size+" static JSX messages. Dynamic metadata, interpolated text and Markdown require separate review; no locale is marked fully verified.");

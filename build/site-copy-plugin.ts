import ts from "typescript";
import type { Plugin } from "vite";

// AST-based transform: only developer-authored JSX text. Do not touch JS
// comparisons, input values, filenames, document data, HTML previews or code.
// The native/local React text is the fallback when translations are missing.
const TAGS = new Set(["a","abbr","aside","b","button","caption","dd","div","dt","em","figcaption","h1","h2","h3","h4","h5","h6","label","legend","li","main","p","small","span","strong","summary","td","th","Button","Link","Label","AccordionTrigger","AccordionContent","DialogTitle","DialogDescription","AlertDialogTitle","AlertDialogDescription","DropdownMenuItem","DropdownMenuLabel","CardTitle","CardDescription","TabsTrigger","SheetTitle","SheetDescription","TooltipContent"]);
const EXCLUDED = new Set(["svg","code","pre","script","style","textarea","option","title","SiteText","LazySiteText","LocalizedDirectory","LanguagePicker","LocalTranslationControl"]);
const protectedText = /^(?:Lazy\s*PDF|PDF|JPG|JPEG|PNG|ZIP|DOCX|XLSX|PPTX|OCR|HTML|KB|MB|DPI|EN|English)$/i;
const isMessage=(s:string)=>/[A-Za-z]{2}/.test(s) && !protectedText.test(s.trim()) && !/&(?:#\w+|\w+);/.test(s) && s.length<=5000;
function tagName(node: ts.Node):string|undefined {
  if(ts.isJsxElement(node)) return node.openingElement.tagName.getText();
  if(ts.isJsxSelfClosingElement(node))return node.tagName.getText();
  return undefined;
}
function blocked(node:ts.Node) {
  for(let p:ts.Node|undefined=node.parent;p;p=p.parent) {
    const tag=tagName(p);
    if(tag && EXCLUDED.has(tag))return true;
    if(ts.isJsxElement(p) && p.openingElement.attributes.properties.some(a=>ts.isJsxAttribute(a) && (a.name.getText()==="translate" && a.initializer && ts.isStringLiteral(a.initializer) && a.initializer.text==="no" || a.name.getText()==="data-document-content")))return true;
  }
  return false;
}
export function transformSiteText(code:string,id:string) {
  const file=ts.createSourceFile(id,code,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  // Do not conceal existing parse errors.
  const edits:{start:number;end:number;value:string}[]=[];
  const messages=new Set<string>();
  function wrap(source:string){messages.add(source);return "<LazySiteText source={"+JSON.stringify(source)+"}/>";}
  function visit(node:ts.Node){
    if(ts.isJsxText(node) && !blocked(node) && TAGS.has(tagName(node.parent)??"")){
      const raw=node.getFullText(file);
      const lines=raw.split(/\r?\n/);
      const text=lines.map((line,i)=>{let s=line.replace(/\t/g," ");if(i!==0)s=s.replace(/^ +/,"");if(i!==lines.length-1)s=s.replace(/ +$/,"");return s}).filter(line=>line.trim()).join(" ");
      const trimmed=text.trim();
      if(isMessage(trimmed)){
        // Preserve inline spacing; React ignores indentation-only newlines.
        const prefix=text.startsWith(" ")?" ":"";
        const suffix=text.endsWith(" ")?" ":"";
        edits.push({start:node.getFullStart(),end:node.end,value:prefix+wrap(trimmed)+suffix});
      }
    } else if(ts.isJsxExpression(node) && node.expression && !blocked(node) && TAGS.has(tagName(node.parent)??"")){
      // Translate literal branches of a JSX conditional without touching the
      // condition or any expression containing user-provided data.
      function literal(expr:ts.Expression){
        if(ts.isStringLiteral(expr) && isMessage(expr.text))edits.push({start:expr.getStart(file),end:expr.end,value:wrap(expr.text)});
        else if(ts.isConditionalExpression(expr)){literal(expr.whenTrue);literal(expr.whenFalse)}
      }
      if(ts.isStringLiteral(node.expression)) {
        if(isMessage(node.expression.text))edits.push({start:node.getStart(file),end:node.end,value:wrap(node.expression.text)});
      } else if(ts.isConditionalExpression(node.expression))literal(node.expression);
    }
    ts.forEachChild(node,visit);
  }
  visit(file);
  if(!edits.length)return {code,messages:[...messages]};
  let result=code;
  for(const e of edits.sort((a,b)=>b.start-a.start))result=result.slice(0,e.start)+e.value+result.slice(e.end);
  // Imports are always module-level. Preserve any initial use-client directive.
  const directive=/^(?:"use client"|'use client');?\s*/.exec(result);
  const at=directive?.[0].length??0;
  result=result.slice(0,at)+'import { SiteText as LazySiteText } from "@/lib/site-copy";\n'+result.slice(at);
  return {code:result,messages:[...messages]};
}
export function siteCopyPlugin():Plugin {
  return {
    name:"lazy-pdf-site-copy", enforce:"pre",
    transform(code,id){
      const path=id.split("?")[0].replace(/\\/g,"/");
      if(!/\/src\/(?:routes|components)\/.*\.tsx$/.test(path) || /\/(LanguagePicker|LocalizedDirectory)\.tsx$/.test(path))return null;
      const output=transformSiteText(code,path);
      return output.code===code?null:{code:output.code,map:null};
    }
  };
}

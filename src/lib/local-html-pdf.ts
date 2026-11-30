import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { canvasToBlob } from "./pdf-render";

const LIMIT=32*1024*1024;
const CSP="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const baseStyle="*{box-sizing:border-box} html,body{margin:0;padding:0;background:white;color:#111} body{font-family:Georgia,serif;font-size:14px;line-height:1.55;padding:32px;overflow-wrap:break-word} img{max-width:100%;height:auto} table{max-width:100%;border-collapse:collapse} pre{white-space:pre-wrap} @page{size:A4;margin:12mm} @media print{body{padding:0} img,figure,table,tr{break-inside:avoid} h1,h2,h3{break-after:avoid} .epub-chapter+.epub-chapter{break-before:page}}";
function inert(html:string){
  const t=document.createElement("template");t.innerHTML=html;
  t.content.querySelectorAll("script,iframe,object,embed,applet,base,meta,link,form,input,button,textarea,select,video,audio,source,svg,math").forEach(el=>el.remove());
  for(const el of t.content.querySelectorAll("*")){
    for(const attr of [...el.attributes]){
      const name=attr.name.toLowerCase();
      if(name.startsWith("on")||["srcdoc","srcset","ping","action","formaction","autofocus","href","xlink:href","poster","background"].includes(name))el.removeAttribute(attr.name);
      if(name==="src"&&!/^data:image\/(?:png|jpeg|gif|webp|bmp);base64,/i.test(attr.value))el.removeAttribute(attr.name);
    }
  }
  return t.innerHTML;
}
export function printableDocument(html:string){
  if(html.length>LIMIT)throw new Error("Document exceeds the local HTML size limit.");
  return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+CSP+'"><style>'+baseStyle+'</style></head><body>'+inert(html)+'</body></html>';
}
function localPath(base:string,ref:string){
  if(!ref||/^[a-z][a-z0-9+.-]*:|^\/\//i.test(ref))return null;
  let path:string;try{path=decodeURIComponent(ref.split(/[?#]/,1)[0]);}catch{return null;}
  const parts=(path.startsWith("/")?path.slice(1):base.slice(0,base.lastIndexOf("/")+1)+path).split("/");
  const clean:string[]=[];
  for(const p of parts){if(!p||p===".")continue;if(p===".."){if(!clean.length)return null;clean.pop();}else clean.push(p);}
  return clean.join("/");
}
function xml(text:string){const doc=new DOMParser().parseFromString(text,"application/xml");if(doc.querySelector("parsererror"))throw new Error("Invalid EPUB metadata.");return doc;}
function elements(doc:Document,name:string){return Array.from(doc.getElementsByTagNameNS("*",name));}
const mimeTypes:Record<string,string>={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",gif:"image/gif",webp:"image/webp",bmp:"image/bmp",woff:"font/woff",woff2:"font/woff2",ttf:"font/ttf",otf:"font/otf"};
export async function epubToPrintableHtml(file:File){
  if(!file.size||file.size>20*1024*1024)throw new Error("Choose a non-empty EPUB up to 20 MB.");
  const zip=await JSZip.loadAsync(await file.arrayBuffer());
  let used=0;
  const cache=new Map<string,Promise<string>>();
  async function read(path:string,type:"text"|"base64"){
    const entry=zip.file(path);if(!entry)throw new Error("Missing EPUB resource: "+path);
    const size=(entry as unknown as {_data?:{uncompressedSize?:number}})._data?.uncompressedSize;
    if(size!==undefined&&(!Number.isFinite(size)||size<0||size>LIMIT||used+size>LIMIT))throw new Error("EPUB resources exceed the browser size limit.");
    const value=await entry.async(type);
    used+=value.length;
    if(used>LIMIT)throw new Error("EPUB resources exceed the browser size limit.");
    return value;
  }
  if(zip.file("META-INF/encryption.xml"))throw new Error("Encrypted or obfuscated EPUB resources are not supported. Use an unprotected EPUB.");
  const container=xml(await read("META-INF/container.xml","text"));
  const opf=elements(container,"rootfile")[0]?.getAttribute("full-path");
  if(!opf)throw new Error("EPUB package not found.");
  const pkg=xml(await read(opf,"text"));
  const manifest=new Map(elements(pkg,"item").map(el=>[el.getAttribute("id"),el.getAttribute("href")]));
  const spine=elements(pkg,"itemref").map(el=>manifest.get(el.getAttribute("idref"))).filter((v):v is string=>!!v);
  if(!spine.length||spine.length>300)throw new Error("No supported reading order, or too many chapters.");
  let omitted=0;
  async function asset(base:string,ref:string){
    if(/^data:(?:image\/(?:png|jpeg|gif|webp|bmp)|font\/(?:woff2?|ttf|otf));base64,/i.test(ref))return ref;
    const path=localPath(base,ref),mime=path&&mimeTypes[path.split(".").pop()?.toLowerCase()??""];
    if(!path||!mime||!zip.file(path)){omitted++;return "";}
    if(!cache.has(path))cache.set(path,read(path,"base64").then(value=>"data:"+mime+";base64,"+value));
    return cache.get(path)!;
  }
  async function css(source:string,base:string){
    // Do not follow external CSS or nested imports. Resolve archive images and fonts.
    source=source.replace(/@import[^;]+;/gi,()=>{omitted++;return "";});
    const matches=[...source.matchAll(/url\(\s*(['"]?)(.*?)\1\s*\)/gi)];
    for(const m of matches){const value=await asset(base,m[2]);source=source.replace(m[0],value?'url("'+value+'")':"none");}
    return source.replace(/<\/style/gi,"");
  }
  const sections:string[]=[],styles:string[]=[],seen=new Set<string>();
  for(const ref of spine){
    const path=localPath(opf,ref);if(!path)throw new Error("Unsupported EPUB chapter path.");
    const t=document.createElement("template");t.innerHTML=await read(path,"text");
    for(const link of [...t.content.querySelectorAll('link[rel~="stylesheet"]')]){
      const target=localPath(path,link.getAttribute("href")??"");
      if(target&&zip.file(target)&&!seen.has(target)){seen.add(target);styles.push(await css(await read(target,"text"),target));}
      else if(!target||!zip.file(target))omitted++;
    }
    for(const style of [...t.content.querySelectorAll("style")]){styles.push(await css(style.textContent??"",path));style.remove();}
    for(const img of [...t.content.querySelectorAll("img")]){
      const src=await asset(path,img.getAttribute("src")??"");
      if(src)img.setAttribute("src",src);else{const alt=img.getAttribute("alt");img.replaceWith(document.createTextNode(alt?"[Image: "+alt+"]":"[Image unavailable]"));}
    }
    for(const node of [...t.content.querySelectorAll("[style]")])node.setAttribute("style",await css(node.getAttribute("style")??"",path));
    sections.push('<section class="epub-chapter">'+inert(t.innerHTML)+'</section>');
    if(sections.reduce((sum,s)=>sum+s.length,0)>LIMIT)throw new Error("EPUB expanded content exceeds browser limit.");
  }
  return {html:styles.map(s=>"<style>"+s+"</style>").join("")+sections.join(""),chapters:sections.length,omitted};
}
async function waitForLayout(frame:HTMLIFrameElement){
  const doc=frame.contentDocument;if(!doc)throw new Error("Preview unavailable.");
  await Promise.race([Promise.all([...doc.images].map(img=>img.decode().catch(()=>{}))),new Promise(resolve=>setTimeout(resolve,5000))]);
  if(doc.fonts)await Promise.race([doc.fonts.ready,new Promise(resolve=>setTimeout(resolve,3000))]);
  return doc;
}
export async function renderHtmlToPdfBlob(html:string){
  const {default:html2canvas}=await import("html2canvas");
  const frame=document.createElement("iframe");
  frame.setAttribute("sandbox","allow-same-origin");
  frame.style.cssText="position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;pointer-events:none";
  try{
    const ready=new Promise<void>((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error("Document rendering timed out.")),10000);frame.onload=()=>{clearTimeout(timeout);resolve();};});
    frame.srcdoc=printableDocument(html);document.body.appendChild(frame);await ready;
    const doc=await waitForLayout(frame),body=doc.body;
    const height=Math.max(body.scrollHeight,1);
    if(height>1123*50)throw new Error("Document is too long for local PDF rendering. Use Print / Save as PDF.");
    const pdf=await PDFDocument.create(),w=595.28,h=841.89,pagePx=Math.floor(h*794/w);
    const boundaries=[...body.querySelectorAll("p,h1,h2,h3,h4,li,table,figure,img,pre,blockquote,.epub-chapter")].map(el=>el.getBoundingClientRect().top+frame.contentWindow!.scrollY).filter(y=>Number.isFinite(y)).sort((a,b)=>a-b);
    for(let y=0;y<height;){
      const ideal=Math.min(height,y+pagePx);
      const candidates=boundaries.filter(b=>b>=y+pagePx*0.82&&b<=ideal);
      const end=ideal<height&&candidates.length?Math.floor(candidates[candidates.length-1]):ideal;
      const slice=Math.max(1,end-y);
      const canvas=await html2canvas(body,{scale:2,x:0,y,width:794,height:slice,windowWidth:794,windowHeight:1123,backgroundColor:"#ffffff",useCORS:false,logging:false});
      try{
        const blob=await canvasToBlob(canvas,"image/png");
        const image=await pdf.embedPng(await blob.arrayBuffer());
        const page=pdf.addPage([w,h]);const drawH=slice*w/794;
        page.drawImage(image,{x:0,y:h-drawH,width:w,height:drawH});
      }finally{canvas.width=0;canvas.height=0;}
      y+=slice;
      if(pdf.getPageCount()>60)throw new Error("Too many pages for local image PDF. Use Print / Save as PDF.");
    }
    const bytes=await pdf.save();
    return new Blob([bytes as BlobPart],{type:"application/pdf"});
  }finally{frame.remove();}
}

import { useMemo, useState, type ReactNode, Fragment } from "react";
import { marked } from "marked";
import { SiteText, useSiteCopy } from "@/lib/site-copy";
type Token={type:string;raw?:string;text?:string;tokens?:Token[];items?:Token[];depth?:number;href?:string;title?:string|null;ordered?:boolean;start?:number|string;header?:Token[];rows?:Token[][];checked?:boolean;task?:boolean};
function headingId(text:string){return text.toLowerCase().replace(/[^\w\s-]/g,"").replace(/\s+/g,"-")}
function safeHref(href?:string){return href && /^(?:https?:\/\/|mailto:|\/[^/]|#)/i.test(href)?href:undefined;}
function tokenContent(token:Token):ReactNode{
  return token.tokens?.length?renderTokens(token.tokens):<SiteText source={token.text??""}/>;
}
function renderTokens(tokens:Token[]):ReactNode {
  return tokens.map((token,i)=>{
    let value:ReactNode;
    switch(token.type){
      case "space":return null;
      case "paragraph":value=<p>{tokenContent(token)}</p>;break;
      case "heading":{const Tag=("h"+Math.max(1,Math.min(6,token.depth??2))) as "h1"|"h2"|"h3"|"h4"|"h5"|"h6";value=<Tag id={token.depth===2?headingId(token.text??""):undefined}>{tokenContent(token)}</Tag>;break;}
      case "text":value=tokenContent(token);break;
      case "strong":value=<strong>{tokenContent(token)}</strong>;break;
      case "em":value=<em>{tokenContent(token)}</em>;break;
      case "del":value=<del>{tokenContent(token)}</del>;break;
      case "codespan":value=<code translate="no">{token.text}</code>;break;
      case "code":value=<pre translate="no"><code>{token.text}</code></pre>;break;
      case "br":value=<br/>;break;
      case "hr":value=<hr/>;break;
      case "blockquote":value=<blockquote>{renderTokens(token.tokens??[])}</blockquote>;break;
      case "link":{const href=safeHref(token.href);value=href?<a href={href} title={token.title??undefined}>{tokenContent(token)}</a>:tokenContent(token);break;}
      case "image":{const href=safeHref(token.href);value=href?<img src={href} alt={token.text??""} loading="lazy"/>:<SiteText source={token.text??""}/>;break;}
      case "list":{const items=(token.items??[]).map((item,n)=><li key={n}>{item.task&&<input type="checkbox" checked={!!item.checked} readOnly disabled/>}{renderTokens(item.tokens??[])}</li>);value=token.ordered?<ol start={typeof token.start==="number"?token.start:undefined}>{items}</ol>:<ul>{items}</ul>;break;}
      case "table":value=<table><thead><tr>{(token.header??[]).map((cell,j)=><th key={j}>{tokenContent(cell)}</th>)}</tr></thead><tbody>{(token.rows??[]).map((row,j)=><tr key={j}>{row.map((cell,k)=><td key={k}>{tokenContent(cell)}</td>)}</tr>)}</tbody></table>;break;
      default:value=<span translate="no">{token.raw??token.text??""}</span>;
    }
    return <Fragment key={i}>{value}</Fragment>;
  });
}
/** Public, developer-authored Markdown only. Never use for uploaded files. */
export function SiteMarkdown({content,className,authorLanguage="en"}:{content:string;className?:string;authorLanguage?:string}){
  const {code,status}=useSiteCopy();
  const [original,setOriginal]=useState(false);
  const tokens=useMemo(()=>marked.lexer(content) as unknown as Token[],[content]);
  const translated=code!=="en"&&authorLanguage==="en"&&!original&&status==="active";
  return <>
    {code!=="en"&&authorLanguage==="en"&&status==="active"&&<div lang="en" dir="ltr" className="my-3 flex flex-wrap items-center gap-3 rounded-lg border border-border p-3 text-xs text-muted-foreground"><span>Machine-assisted reading view where available. The original English text remains authoritative.</span><button type="button" onClick={()=>setOriginal(v=>!v)} className="font-semibold underline">{original?"Show reading translation":"Show original English"}</button></div>}
    {translated?<div className={className}>{renderTokens(tokens)}</div>:<div className={className} lang={authorLanguage} dangerouslySetInnerHTML={{__html:marked.parse(content,{async:false}) as string}}/>}
  </>;
}

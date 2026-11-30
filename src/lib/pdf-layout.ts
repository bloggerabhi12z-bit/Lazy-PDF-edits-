import { loadPdf } from "./pdf-render";

export type LayoutCell = {text:string;x:number;end:number;size:number;font:string};
export type LayoutRow = {y:number;cells:LayoutCell[]};
export type LayoutPage = {width:number;height:number;rows:LayoutRow[]};
export type Grid = {columns:number[];rows:string[][]};
export async function readPdfLayout(file:File):Promise<LayoutPage[]> {
  const pdf=await loadPdf(file);
  try {
    const pages:LayoutPage[]=[];
    for(let n=1;n<=pdf.numPages;n++){
      const page=await pdf.getPage(n);
      const vp=page.getViewport({scale:1}) as ReturnType<typeof page.getViewport>&{transform?:number[]};
      const data=await page.getTextContent();
      const items=data.items.flatMap(item=>{
        const t=item.transform;
        if(!item.str?.trim()||!t||t.length<6)return [];
        const v=vp.transform??[1,0,0,-1,0,vp.height];
        const x=v[0]*t[4]+v[2]*t[5]+v[4],y=v[1]*t[4]+v[3]*t[5]+v[5];
        const size=Math.max(1,Math.hypot(t[2],t[3]));
        return [{text:item.str,x,y,end:x+Math.max(0,item.width??0),size,font:(item as {fontName?:string}).fontName??""}];
      }).filter(i=>Number.isFinite(i.x)&&Number.isFinite(i.y)).sort((a,b)=>a.y-b.y||a.x-b.x);
      const bands:{y:number;size:number;items:typeof items}[]=[];
      for(const item of items){
        const last=bands[bands.length-1];
        if(last&&Math.abs(item.y-last.y)<=Math.max(2,Math.min(last.size,item.size)*0.4))last.items.push(item);
        else bands.push({y:item.y,size:item.size,items:[item]});
      }
      const rows=bands.map(b=>{
        const cells:LayoutCell[]=[];
        for(const it of b.items.sort((a,b)=>a.x-b.x)){
          const last=cells[cells.length-1];
          const gap=last?it.x-last.end:Infinity;
          if(last&&gap<=Math.max(5,Math.min(last.size,it.size)*0.85)){
            const sep=gap>Math.max(0.8,it.size*0.12)&&!/\s$/.test(last.text)&&!/^\s/.test(it.text)?" ":"";
            last.text+=sep+it.text;last.end=Math.max(last.end,it.end);
          }else cells.push({text:it.text.trim(),x:it.x,end:it.end,size:it.size,font:it.font});
        }
        return {y:b.y,cells};
      });
      pages.push({width:vp.width,height:vp.height,rows});
    }
    if(!pages.length)throw new Error("PDF has no pages.");
    return pages;
  }finally{await pdf.destroy();}
}
// Column anchors cluster left-aligned entries. Right-aligned numbers can
// match a recurring right edge. Unmatched entries get their own column.
export function inferGrid(rows:LayoutRow[]):Grid{
  const anchors:{x:number;end:number;count:number}[]=[];
  function find(c:LayoutCell){return anchors.find(a=>Math.abs(a.x-c.x)<=5||(/^[+-]?[\d,.()%₹$€£\s]+$/.test(c.text)&&Math.abs(a.end-c.end)<=4));}
  for(const row of rows)for(const c of row.cells){
    const a=find(c);
    if(a)a.count++;
    else anchors.push({x:c.x,end:c.end,count:1});
  }
  anchors.sort((a,b)=>a.x-b.x);
  if(anchors.length>256)throw new Error("Too many inferred columns. Split the PDF into simpler sections first.");
  return {columns:anchors.map(a=>a.x),rows:rows.map(row=>{
    const cells=anchors.map(()=>"");
    for(const c of row.cells){const a=find(c);const i=a?anchors.indexOf(a):0;cells[i]+=(cells[i]?" ":"")+c.text;}
    return cells;
  })};
}
// Only group consecutive rows with comparable column locations; don't
// turn every paragraph or multi-column page into a table automatically.
export function tableGroups(rows:LayoutRow[]):{rows:LayoutRow[];table:boolean}[]{
  const groups:{rows:LayoutRow[];table:boolean}[]=[];
  for(let i=0;i<rows.length;){
    const first=rows[i];let j=i+1;
    if(first.cells.length>=2)while(j<rows.length&&rows[j].cells.length===first.cells.length&&rows[j].cells.every((c,k)=>Math.abs(c.x-first.cells[k].x)<=8||Math.abs(c.end-first.cells[k].end)<=5)&&rows[j].y-rows[j-1].y<Math.max(32,first.cells[0].size*3))j++;
    const table=j-i>=2;
    groups.push({rows:rows.slice(i,table?j:i+1),table});i=table?j:i+1;
  }
  return groups;
}

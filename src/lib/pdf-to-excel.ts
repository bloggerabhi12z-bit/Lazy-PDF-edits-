import JSZip from "jszip";
import { inferGrid,readPdfLayout,type LayoutPage } from "./pdf-layout";
const esc=(s:string)=>s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"").replace(/[&<>]/g,c=>c==="&"?"&amp;":c==="<"?"&lt;":"&gt;");
function col(n:number){let s="";for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s;}
export async function convertPdfToExcel(file:File,layout?:LayoutPage[]):Promise<Blob>{
  const pages=layout??await readPdfLayout(file);
  if(pages.some(p=>!p.rows.length))throw new Error("At least one page has no selectable text. Run OCR first or remove blank pages.");
  const zip=new JSZip();
  const start='<?xml version="1.0" encoding="UTF-8"?>';
  const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const rel="http://schemas.openxmlformats.org/package/2006/relationships";
  const docRel="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  zip.file("[Content_Types].xml",start+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+pages.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("")+'</Types>');
  zip.file("_rels/.rels",start+'<Relationships xmlns="'+rel+'"><Relationship Id="rId1" Type="'+docRel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  zip.file("xl/workbook.xml",start+'<workbook xmlns="'+ns+'" xmlns:r="'+docRel+'"><sheets>'+pages.map((_,i)=>'<sheet name="Page '+(i+1)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets></workbook>');
  zip.file("xl/_rels/workbook.xml.rels",start+'<Relationships xmlns="'+rel+'">'+pages.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+docRel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join("")+'</Relationships>');
  for(let i=0;i<pages.length;i++){
    const grid=inferGrid(pages[i].rows);
    const widths=grid.columns.map((_,j)=>Math.max(10,Math.min(60,grid.rows.reduce((max,row)=>Math.max(max,row[j].length),0)+2)));
    const rows=grid.rows.map((row,n)=>'<row r="'+(n+1)+'">'+row.map((v,j)=>{
      if(!v)return "";
      const address=col(j)+(n+1);
      // Preserve IDs, dates, currency strings, leading zeroes and long integers.
      const numeric=/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)&&v.replace(/[-.]/g,"").length<=15&&Number.isFinite(Number(v));
      return numeric?'<c r="'+address+'"><v>'+v+'</v></c>':'<c r="'+address+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
    }).join("")+'</row>').join("");
    zip.file("xl/worksheets/sheet"+(i+1)+".xml",start+'<worksheet xmlns="'+ns+'"><cols>'+widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join("")+'</cols><sheetData>'+rows+'</sheetData></worksheet>');
  }
  return zip.generateAsync({type:"blob",mimeType:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
}

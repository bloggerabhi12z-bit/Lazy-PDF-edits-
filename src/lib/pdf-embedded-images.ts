import JSZip from "jszip";
import { loadPdf,canvasToBlob } from "./pdf-render";
type DecodedImage={width:number;height:number;kind?:number;data?:Uint8Array|Uint8ClampedArray;bitmap?:ImageBitmap};
type ObjectStore={get(id:string,callback:(image:DecodedImage|null)=>void):unknown};
type ImagePage={getOperatorList():Promise<{fnArray:number[];argsArray:unknown[][]}>;objs:ObjectStore;commonObjs:ObjectStore};
async function readObject(store:ObjectStore,id:string):Promise<DecodedImage|null>{
  return new Promise(resolve=>{
    const timer=setTimeout(()=>resolve(null),8000);
    try{store.get(id,img=>{clearTimeout(timer);resolve(img);});}catch{clearTimeout(timer);resolve(null);}
  });
}
async function encode(image:DecodedImage):Promise<Blob>{
  const {width,height,bitmap,data}=image;
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width>8192||height>8192||width*height>16_000_000)throw new Error("Image exceeds safe browser memory limit.");
  const canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  try{
    const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas unavailable.");
    if(bitmap)ctx.drawImage(bitmap,0,0);
    else if(data){
      const rgba=ctx.createImageData(width,height);
      const target=rgba.data;
      if(data.length===width*height*4)target.set(data);
      else if(data.length===width*height*3){for(let i=0,j=0;i<data.length;i+=3,j+=4){target[j]=data[i];target[j+1]=data[i+1];target[j+2]=data[i+2];target[j+3]=255;}}
      else if(image.kind===1&&data.length===Math.ceil(width/8)*height){
        const stride=Math.ceil(width/8);
        for(let y=0;y<height;y++)for(let x=0;x<width;x++){const g=(data[y*stride+(x>>3)]&(128>>(x&7)))?255:0;const j=(y*width+x)*4;target[j]=target[j+1]=target[j+2]=g;target[j+3]=255;}
      }else if(data.length===width*height){for(let i=0,j=0;i<data.length;i++,j+=4){target[j]=target[j+1]=target[j+2]=data[i];target[j+3]=255;}}
      else throw new Error("Unsupported image encoding.");
      ctx.putImageData(rgba,0,0);
    }else throw new Error("Image unavailable.");
    return await canvasToBlob(canvas,"image/png");
  }finally{canvas.width=0;canvas.height=0;}
}
export async function extractEmbeddedImages(file:File,progress?:(current:number,total:number)=>void){
  const {OPS}=await import("pdfjs-dist");
  const pdf=await loadPdf(file);
  try{
    const zip=new JSZip();let count=0,skipped=0,totalBytes=0;
    for(let n=1;n<=pdf.numPages;n++){
      const p=await pdf.getPage(n) as unknown as ImagePage;
      const ops=await p.getOperatorList();
      const seen=new Set<string>();
      let index=0;
      for(let i=0;i<ops.fnArray.length;i++){
        const op=ops.fnArray[i],args=ops.argsArray[i]??[];
        let image:DecodedImage|null=null;
        if(op===OPS.paintImageXObject||op===OPS.paintImageXObjectRepeat){
          const id=args[0];
          if(typeof id!=="string"||seen.has(id))continue;
          seen.add(id);image=await readObject(id.startsWith("g_")?p.commonObjs:p.objs,id);
        }else if(op===OPS.paintInlineImageXObject)image=args[0] as DecodedImage;
        else if(op===OPS.paintInlineImageXObjectGroup||op===OPS.paintImageMaskXObject||op===OPS.paintImageMaskXObjectGroup||op===OPS.paintImageMaskXObjectRepeat){skipped++;continue;}
        else continue;
        if(!image){skipped++;continue;}
        let blob:Blob;try{blob=await encode(image);}catch{skipped++;continue;}
        totalBytes+=blob.size;
        if(totalBytes>100*1024*1024||count>=1000)throw new Error("Extracted images exceed the browser limit. Split the PDF into smaller files first.");
        index++;count++;
        zip.file("page-"+String(n).padStart(3,"0")+"-image-"+String(index).padStart(3,"0")+".png",blob);
      }
      progress?.(n,pdf.numPages);
    }
    if(!count)throw new Error(skipped?"No supported embedded images could be extracted. Try PDF to PNG for page renderings.":"No embedded raster images found. Vector graphics are not separate image files.");
    return {blob:await zip.generateAsync({type:"blob",mimeType:"application/zip"}),count,skipped};
  }finally{await pdf.destroy();}
}

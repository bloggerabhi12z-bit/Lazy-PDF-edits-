import { PDFDocument } from "pdf-lib";
import { loadPdf } from "./pdf-render";

/** Decrypt the PDF structure, not screenshots. Passwords remain in the browser. */
export async function unlockPdfPreservingContent(file:File,password:string):Promise<Uint8Array> {
  let source:Awaited<ReturnType<typeof loadPdf>>|undefined;
  let engine:Awaited<ReturnType<typeof import("@wasm-zoo/qpdf")["load"]>>|undefined;
  let timeout:number|undefined;
  let stopped=false;
  try{
    source=await loadPdf(file,password);
    const expected=source.numPages;
    await source.destroy();
    source=undefined;
    const input=new Uint8Array(await file.arrayBuffer());
    const task=(async()=>{
      const {load}=await import("@wasm-zoo/qpdf");
      if(stopped)throw new Error("Unlock stopped");
      engine=await load();
      if(stopped){engine.dispose();engine=undefined;throw new Error("Unlock stopped");}
      const result=await engine.exec(["--password="+password,"--decrypt","/input.pdf","/output.pdf"],{files:[{name:"/input.pdf",data:input}],outputs:["/output.pdf"]});
      const output=result.files[0]?.data;
      if(!output?.length)throw new Error("No unlocked output");
      const bytes=Uint8Array.from(output);
      const doc=await PDFDocument.load(bytes,{updateMetadata:false});
      if(doc.isEncrypted||doc.getPageCount()!==expected||!expected)throw new Error("Invalid unlocked PDF");
      return bytes;
    })();
    return await Promise.race([task,new Promise<never>((_,reject)=>{timeout=window.setTimeout(()=>reject(new Error("Unlock timed out")),45000);})]);
  }catch{throw new Error("Could not unlock this PDF. Check the known password.");}
  finally{stopped=true;window.clearTimeout(timeout);try{engine?.dispose();}catch{/* best effort */}await source?.destroy();}
}

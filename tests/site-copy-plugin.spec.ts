import { test, expect } from "@playwright/test";
import ts from "typescript";
import { transformSiteText } from "../build/site-copy-plugin";
test("source transform preserves executable expressions, user content and form values", ()=>{
 const source='export function Tool({file, busy, size}:{file:File;busy:boolean;size:number}) { return <div><p>Compression settings</p><button>{busy ? "Processing now" : "Compress PDF"}</button>{size > 0 && size < 50 && <span>Ready to download</span>}<span>{file.name}</span><select><option value="high">High quality</option></select><textarea defaultValue="Original value"/><p translate="no">Do not translate</p><div data-document-content><p>Source file text</p></div></div>; }';
 const result=transformSiteText(source,"/src/components/tools/Fixture.tsx");
 expect(result.messages.sort()).toEqual(["Compress PDF","Compression settings","Processing now","Ready to download"].sort());
 expect(result.code).toContain("size > 0 && size < 50");
 expect(result.code).toContain("{file.name}");
 expect(result.code).toContain('<option value="high">High quality</option>');
 expect(result.code).toContain('<textarea defaultValue="Original value"/>');
 const output=ts.transpileModule(result.code,{compilerOptions:{jsx:ts.JsxEmit.ReactJSX},reportDiagnostics:true});
 expect(output.diagnostics?.filter(d=>d.category===ts.DiagnosticCategory.Error)).toEqual([]);
});

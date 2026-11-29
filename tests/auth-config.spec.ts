import {test,expect} from "@playwright/test";
import {validatePublicAuthConfig} from "../src/lib/public-auth-config";
const url="https://sample.supabase.co";
const jwt=(role:string)=>"header."+Buffer.from(JSON.stringify({role})).toString("base64url")+".signature";
test("only browser public keys accepted",()=>{
 expect(validatePublicAuthConfig(url,jwt("anon"))).not.toBeNull();
 expect(validatePublicAuthConfig(url,"sb_publishable_example")).not.toBeNull();
 expect(validatePublicAuthConfig(url,jwt("service_role"))).toBeNull();
 expect(validatePublicAuthConfig(url,"sb_secret_example")).toBeNull();
 expect(validatePublicAuthConfig("https://placeholder.supabase.co",jwt("anon"))).toBeNull();
 expect(validatePublicAuthConfig(undefined,undefined)).toBeNull();
});
test("sign-in opens a visible dialog",async({page})=>{
 await page.goto(process.env.LAZY_PDF_TEST_URL||"http://localhost:5173");
 await page.setViewportSize({width:1280,height:800});
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await expect(page.getByRole("dialog",{name:"Sign in to Lazy PDF"})).toBeVisible();
 await expect(page.getByRole("dialog")).toContainText("PDF tools");
});

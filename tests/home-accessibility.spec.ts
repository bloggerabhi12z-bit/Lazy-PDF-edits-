import {test,expect} from "@playwright/test";
const base=process.env.LAZY_PDF_TEST_URL||"http://localhost:5173";
test("homepage exposes labeled file and search controls and opens native picker",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(base);
 await expect(page.getByRole("textbox",{name:"Search PDF tools"})).toBeVisible();
 await expect(page.getByRole("button",{name:"Choose files",exact:true})).toHaveCount(1);
 await expect(page.locator("input[type=file]").first()).toHaveAttribute("aria-hidden","true");
 const [chooser]=await Promise.all([page.waitForEvent("filechooser"),page.getByRole("button",{name:"Choose files",exact:true}).click()]);
 await chooser.setFiles({name:"fixture.pdf",mimeType:"application/pdf",buffer:Buffer.from("%PDF-1.4\n")});
 await expect(page.getByText("fixture.pdf",{exact:true})).toBeVisible();
});
test("guest can open sign-in without waiting for background session restoration",async({page})=>{
 await page.setViewportSize({width:1280,height:800});
 await page.goto(base);
 await page.getByRole("button",{name:"Sign in",exact:true}).click();
 await expect(page.getByRole("dialog",{name:"Sign in to Lazy PDF"})).toBeVisible();
});

for(const width of [320,390,768,1024,1440]){
  test("header sign-in remains visible without opening menu at "+width+"px",async({page})=>{
    await page.setViewportSize({width,height:850});
    await page.goto(base);
    const header=page.locator("header").first();
    const login=header.getByRole("button",{name:"Sign in",exact:true});
    await expect(login).toBeVisible();
    await expect(login).toHaveCount(1);
    await expect(page.locator("#mobile-navigation")).toHaveCount(0);
    const rect=await login.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect!.height).toBeGreaterThanOrEqual(44);
    expect(rect!.width).toBeGreaterThanOrEqual(44);
    expect(rect!.x).toBeGreaterThanOrEqual(0);
    expect(rect!.x+rect!.width).toBeLessThanOrEqual(width);
    expect(await header.evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(width);
    await login.click();
    await expect(page.getByRole("dialog",{name:"Sign in to Lazy PDF"})).toBeVisible();
  });
}

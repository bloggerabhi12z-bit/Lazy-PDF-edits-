import {test,expect} from "@playwright/test";
const base=process.env.LAZY_PDF_TEST_URL||"http://localhost:5173";
test("homepage exposes labeled file and search controls and opens native picker",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto(base);
 await expect(page.getByRole("textbox",{name:"Search PDF tools"})).toBeVisible();
 await expect(page.locator("input[type=file]").first()).toHaveAccessibleName("Choose files");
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

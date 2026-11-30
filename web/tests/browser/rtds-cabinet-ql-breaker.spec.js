import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const id='#cabinet-ql-exterior',button='[data-cabinet-ql-button]';
async function open(page){
 await page.goto('./#rtds-chapter-1a');
 await page.locator('#cabinet-auxiliary > summary').click();
 await page.locator('.cabinet-component-reference > summary').click();
 await page.locator(button).click();await page.locator(id).scrollIntoViewIfNeeded();
}
for(const width of [1366,390])test(`QL breaker renders an exclusive photo exterior at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await open(page);
 const panel=page.locator(id),stage=panel.locator('.cabinet-led-stage');await stage.scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-rendered','true');await expect(panel.locator('canvas')).toHaveCount(1);
 await expect(panel).toContainText('不模拟通断或跳闸');
 await expect(panel.getByRole('link',{name:'看同型号实物照片'})).toHaveAttribute('href',/b01ff0b9d8b4467ab8e430fb559064d7/);
 expect(Number(await stage.getAttribute('data-triangles'))).toBeGreaterThan(1000);
 await mkdir('screenshots',{recursive:true});await stage.screenshot({path:`screenshots/cabinet-ql-breaker-${width}.png`});
 await page.locator('[data-cabinet-rsen-button]').click();
 await expect(panel).toBeHidden();await expect(panel.locator('canvas')).toHaveCount(0);
 await expect(page.locator(button)).toHaveAttribute('aria-expanded','false');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
test('QL breaker keeps both sample links with no WebGL',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return /webgl/.test(name)?null:get.call(this,name,...args);};});
 await open(page);const panel=page.locator(id);await expect(panel).toContainText('3D 视图不可用');
 await expect(panel.getByRole('link',{name:'另一张同型号实物照'})).toBeVisible();
 await expect(panel.locator('canvas')).toHaveCount(0);
});

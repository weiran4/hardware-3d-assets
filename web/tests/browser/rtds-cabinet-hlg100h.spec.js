import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const panel='#cabinet-led-exterior',trigger='[data-cabinet-led-button]',stage=panel+' .cabinet-led-stage';
async function open(page){
 await page.goto('./#rtds-chapter-1a');
 await page.locator('#cabinet-auxiliary > summary').click();
 await page.locator('.cabinet-component-reference > summary').click();
 await expect(page.locator(panel)).toBeHidden();
 await page.locator(trigger).click();
 await page.locator(stage).scrollIntoViewIfNeeded();
}
for(const width of [1366,390])test(`HLG-100H-24B photo-referenced exterior renders at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await open(page);
 await expect(page.locator(stage)).toHaveAttribute('data-rendered','true');
 await expect(page.locator(panel+' canvas')).toHaveCount(1);
 await expect(page.locator(panel)).toContainText(/不是 GTIO 电源/);
 await expect(page.getByRole('link',{name:'看同型号实物照片'})).toHaveAttribute('href',/B60AAOSw9fxkdjqd/);
 await expect(page.locator(trigger)).toHaveAttribute('aria-expanded','true');
 expect(Number(await page.locator(stage).getAttribute('data-triangles'))).toBeGreaterThan(1600);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await mkdir('screenshots',{recursive:true});
 await page.locator(stage).screenshot({path:`screenshots/cabinet-hlg100h-${width}.png`});
 await page.getByRole('button',{name:'回到照片角度'}).click();
 if(width>500){
  await page.locator('.cabinet-component-reference > summary').click();
  await expect(page.locator(panel+' canvas')).toHaveCount(0);
  await page.locator('.cabinet-component-reference > summary').click();
  await page.locator(stage).scrollIntoViewIfNeeded();
  await expect(page.locator(panel+' canvas')).toHaveCount(1);
  await page.locator('[data-variant="novacor-2.0"]').click();
  await expect(page.locator(panel+' canvas')).toHaveCount(0);
 }else{
  await page.locator(trigger).click();await expect(page.locator(panel)).toBeHidden();await expect(page.locator(panel+' canvas')).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});
test('HLG fallback has the same actual photo and no surrogate model when WebGL is unavailable',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...rest){return /webgl/.test(name)?null:get.call(this,name,...rest);};});
 await page.goto('./#rtds-chapter-1a');await page.locator('#cabinet-auxiliary > summary').click();await page.locator('.cabinet-component-reference > summary').click();await page.locator(trigger).click();
 await page.locator(panel).scrollIntoViewIfNeeded();
 await expect(page.locator(panel)).toContainText('3D 视图不可用');
 await expect(page.getByRole('link',{name:'看同型号实物照片'})).toBeVisible();
 await expect(page.locator(panel+' canvas')).toHaveCount(0);
});

import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const panel='#cabinet-rsen-exterior',stage=panel+' .cabinet-led-stage',trigger='[data-cabinet-rsen-button]';
async function open(page){
 await page.goto('./#rtds-chapter-1a');await page.locator('#cabinet-auxiliary > summary').click();
 await page.locator('.cabinet-component-reference > summary').click();
 await page.locator(trigger).click();await page.locator(panel).scrollIntoViewIfNeeded();
}
for(const width of [1366,390])test(`RSEN-2020D exact exterior at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await open(page);await page.locator(stage).scrollIntoViewIfNeeded();
 await expect(page.locator(stage)).toHaveAttribute('data-rendered','true');
 await expect(page.locator(panel+' canvas')).toHaveCount(1);
 expect(Number(await page.locator(stage).getAttribute('data-triangles'))).toBeGreaterThan(1800);
 await expect(page.locator(panel)).toContainText('不展示市电接线');
 await expect(page.locator(panel).getByRole('link',{name:'看同型号实物照片'})).toHaveAttribute('href',/FbUAAOSwc4xiPSJv/);
 await expect(page.locator(panel).getByRole('link',{name:'另一张同型号实物照'})).toHaveAttribute('href',/9A4AAOSwUtJiQTI9/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await mkdir('screenshots',{recursive:true});
 await page.locator(stage).screenshot({path:`screenshots/cabinet-rsen2020d-${width}.png`});
 await page.locator(panel).getByRole('button',{name:'回到照片角度'}).click();
 await page.locator('[data-cabinet-led-button]').click();
 await expect(page.locator(panel)).toBeHidden();await expect(page.locator(panel+' canvas')).toHaveCount(0);
 await expect(page.locator(trigger)).toHaveAttribute('aria-expanded','false');
 await page.locator('#cabinet-led-exterior .cabinet-led-stage').scrollIntoViewIfNeeded();
 await expect(page.locator('#cabinet-led-exterior canvas')).toHaveCount(1);
 await page.locator(trigger).click();await expect(page.locator('#cabinet-led-exterior canvas')).toHaveCount(0);
 await page.locator(stage).scrollIntoViewIfNeeded();await expect(page.locator(stage)).toHaveAttribute('data-rendered','true');
 expect(errors).toEqual([]);
});
test('RSEN exact photo links survive without WebGL',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...rest){return /webgl/.test(name)?null:get.call(this,name,...rest);};});
 await open(page);await expect(page.locator(panel)).toContainText('3D 视图不可用');
 await expect(page.locator(panel).getByRole('link',{name:'看同型号实物照片'})).toBeVisible();await expect(page.locator(panel+' canvas')).toHaveCount(0);
});

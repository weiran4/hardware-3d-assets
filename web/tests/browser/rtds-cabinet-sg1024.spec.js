import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const selector='[data-cabinet-sg1024-button]',id='#cabinet-sg1024-exterior';
async function open(page){
 await page.goto('./#rtds-chapter-1a');
 await page.locator('#cabinet-auxiliary > summary').click();
 await page.locator('.cabinet-component-reference > summary').click();
 await page.locator(selector).click();
 const panel=page.locator(id),stage=panel.locator('.cabinet-led-stage');
 await stage.scrollIntoViewIfNeeded();return {panel,stage};
}
for(const width of [1366,390])test(`SG1024 photographed revision front and rear render on ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const {panel,stage}=await open(page);
 await expect(stage).toHaveAttribute('data-rendered','true');
 await expect(panel).toContainText('Ver 11.0');
 await expect(panel).toContainText('手册未明确柜内硬件版本');
 await expect(panel.getByRole('link',{name:'实物背面'})).toHaveAttribute('href',/4rcAAeSwPIZ/);
 expect(Number(await stage.getAttribute('data-triangles'))).toBeGreaterThan(10000);
 await mkdir('screenshots',{recursive:true});
 await expect(stage).toHaveAttribute('data-facing','front');
 const front=await panel.locator('canvas').screenshot({path:`screenshots/cabinet-sg1024-front-${width}.png`});
 await panel.getByRole('button',{name:'看背面'}).click();
 await expect(stage).toHaveAttribute('data-facing','rear');
 const rear=await panel.locator('canvas').screenshot({path:`screenshots/cabinet-sg1024-rear-${width}.png`});
 expect(rear.equals(front)).toBe(false);
 await panel.getByRole('button',{name:'回到照片角度'}).click();
 await expect(stage).toHaveAttribute('data-facing','front');
 await page.locator('[data-cabinet-ql-button]').click();
 await expect(panel).toBeHidden();
 await expect(panel.locator('canvas')).toHaveCount(0);
 await expect(page.locator(selector)).toHaveAttribute('aria-expanded','false');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 expect(errors).toEqual([]);
});
test('SG1024 front/rear photos and matching datasheet stay reachable with no WebGL',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return /webgl/.test(name)?null:get.call(this,name,...args);};});
 const {panel,stage}=await open(page);
 await expect(stage).toHaveAttribute('data-rendered','unavailable');
 await expect(panel.getByRole('link',{name:'看同型号实物照片'})).toBeVisible();
 await expect(panel.getByRole('link',{name:'实物背面'})).toBeVisible();
 await expect(panel.getByRole('link',{name:'厂商 Ver 11.0 规格书'})).toBeVisible();
 await expect(panel.getByRole('button',{name:'看背面'})).toBeDisabled();
});

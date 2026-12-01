import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
for(const width of [1280,390])test('P39 detached copper SFP inspection keeps route at '+width,async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:920});
 await page.goto('./#rtds-presentation-39');
 const host=page.locator('.lightudp-bench'),stage=host.locator('.lightudp-stage');
 await stage.scrollIntoViewIfNeeded();await expect(stage).toHaveAttribute('data-photo-status','ready');
 await expect(stage).toHaveAttribute('data-sfp-model','finisar-fclf8522p2btl-copper-sfp');
 await host.getByRole('button',{name:'接上网线'}).click();await expect(stage).toHaveAttribute('data-wires','1');
 const unchanged=await stage.getAttribute('data-wire-endpoints');
 const front=host.getByRole('button',{name:'看铜 SFP 网口'}),back=host.getByRole('button',{name:'看铜 SFP 尾部'}),all=host.getByRole('button',{name:'查看全部',exact:true});
 await front.click();await expect(stage).toHaveAttribute('data-wires-visible','false');
 await expect(stage).toHaveAccessibleName(/网口.*未接线/);
 await expect(front).toHaveAttribute('aria-pressed','true');
 await expect(host.locator('[data-lightudp-step]')).toBeDisabled();
 const x=async()=>JSON.parse(await stage.getAttribute('data-camera-position'))[0];
 await expect.poll(x).toBeLessThan(0);
 if(process.env.SFP_QA_DIR){await mkdir(process.env.SFP_QA_DIR,{recursive:true});await stage.locator('canvas').screenshot({path:`${process.env.SFP_QA_DIR}/jack-${width}.png`});}
 await back.click();await expect(stage).toHaveAccessibleName(/尾部.*未接线/);
 await expect.poll(x).toBeGreaterThan(0);
 if(process.env.SFP_QA_DIR)await stage.locator('canvas').screenshot({path:`${process.env.SFP_QA_DIR}/tail-${width}.png`});
 expect(await stage.getAttribute('data-wire-endpoints')).toBe(unchanged);
 await all.click();await expect(stage).toHaveAttribute('data-wires-visible','true');
 await expect(host.locator('[data-lightudp-step]')).toBeEnabled();
 await host.locator('[data-lightudp="topology"]').selectOption('switch');
 await expect(stage).toHaveAttribute('data-wires','2');
 await expect(stage.locator('canvas')).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('P39 sample photos and compatibility boundary work without WebGL',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return /webgl/.test(name)?null:get.call(this,name,...args);};});
 await page.goto('./#rtds-presentation-39');
 const host=page.locator('.lightudp-bench'),details=host.locator('.lightudp-sfp-evidence');
 await details.locator('summary').click();
 await expect(details).toContainText('不是 NovaCor Light 的认证或推荐型号');
 await expect(details.getByRole('link',{name:/实物网口/})).toHaveAttribute('href',/7bMAAOSwvGRhu5pl/);
 await expect(details.getByRole('link',{name:/实物尾部/})).toHaveAttribute('href',/84AAAOSw2xhhu5po/);
});

for(const width of [1280,390])test('P39 LC optical identification and invalid link at '+width,async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:920});
 await page.goto('./#rtds-presentation-39');
 const host=page.locator('.lightudp-bench'),stage=host.locator('.lightudp-stage');
 await stage.scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-photo-status','ready');
 await expect(stage).toHaveAttribute('data-optic-model','finisar-ftlf8519p3bnl-duplex-lc-sfp');
 await host.getByRole('button',{name:'接上网线'}).click();
 await expect(stage).toHaveAttribute('data-wires','1');
 const wires=await stage.getAttribute('data-wire-endpoints');
 for(const [label,id,orientation] of [['看光 SFP 双 LC 口','optical-sfp-lc',-1],['看光 SFP 尾部','optical-sfp-tail',1]]){
  const button=host.getByRole('button',{name:label,exact:true});
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed','true');
  await expect(stage).toHaveAttribute('data-focused-device',id);
  await expect(stage).toHaveAttribute('data-wires-visible','false');
  await expect(stage).toHaveAccessibleName(/光 SFP.*未接线/);
  await expect(host.locator('[data-lightudp-step]')).toBeDisabled();
  await expect.poll(async()=>Math.sign(JSON.parse(await stage.getAttribute('data-camera-position'))[0])).toBe(orientation);
  if(process.env.OPTIC_QA_DIR){
   await mkdir(process.env.OPTIC_QA_DIR,{recursive:true});
   await stage.locator('canvas').screenshot({path:process.env.OPTIC_QA_DIR+'/'+id+'-'+width+'.png'});
  }
 }
 expect(await stage.getAttribute('data-wire-endpoints')).toBe(wires);
 await host.getByRole('button',{name:'查看全部',exact:true}).click();
 await expect(stage).toHaveAttribute('data-wires-visible','true');
 await expect(host.locator('[data-lightudp-step]')).toBeEnabled();
 await host.locator('[data-lightudp="medium"]').selectOption('fiber');
 await expect(host).toHaveAttribute('data-physical','false');
 await expect(host.locator('[data-lightudp-step]')).toBeDisabled();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('P39 optical evidence remains usable without WebGL',async({page})=>{
 await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(name,...args){return /webgl/.test(name)?null:get.call(this,name,...args);};});
 await page.goto('./#rtds-presentation-39');
 const details=page.locator('.lightudp-optic-evidence');
 await details.locator('summary').click();
 await expect(details).toContainText('不是 Light 或其他 RTDS 端口的支持型号');
 await expect(details.getByRole('link',{name:/实物机身/})).toHaveAttribute('href',/0-8AAOSwmZde2HJV/);
 await expect(details.getByRole('link',{name:/实物尾部/})).toHaveAttribute('href',/l4oAAOSwYN5e2HIN/);
 await expect(details.getByRole('link',{name:/双 LC 外形图/})).toHaveAttribute('href',/#page=8$/);
});

test('SFP comparison does not leak into the P39 analogue or digital bench',async({page})=>{
 await page.goto('./#rtds-presentation-39');
 for(const selector of ['.lightbench-bench','.lightdio-bench']){
  const b=page.locator(selector);await b.scrollIntoViewIfNeeded();
  await expect(b.locator('.lightbench-stage')).toHaveAttribute('data-photo-status','ready');
  await expect(b.locator('[data-device-focus*="sfp"]')).toHaveCount(0);
 }
});

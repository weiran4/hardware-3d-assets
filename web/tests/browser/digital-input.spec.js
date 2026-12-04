import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
const root='#rtds-digital-input',id=k=>'#digital-'+k;
async function open(page,hash='#rtds-digital-input'){await page.goto('./'+hash);await expect(page.locator(root)).toBeVisible();await expect(page.locator(id('heading'))).toBeFocused();}
for(const mode of ['desktop','mobile','fallback'])test(`3D digital input dry and wet interactive lab ${mode}`,async({page})=>{
 if(mode!=='desktop')await page.setViewportSize({width:390,height:844});
 if(mode==='fallback')await page.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return /webgl/.test(t)?null:get.call(this,t,...a);};});
 await open(page);const result=page.locator(id('result')),raw=page.locator(id('raw'));
 await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded',mode==='fallback'?'error':'true');
 await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await expect(raw).toHaveText('1');await expect(result).toHaveAttribute('data-status','ready');
 await page.locator(id('contact')).click();await expect(raw).toHaveText('0');await expect(page.locator(root)).toHaveAttribute('data-flow','true');
 if(mode!=='fallback'){await expect(page.locator(id('scene'))).toHaveAttribute('data-triangles',/^[1-9]\d+$/);await page.locator(id('animate')).click();await expect(page.locator(root)).toHaveAttribute('data-playing','true');await page.locator(id('animate')).click();}
 await page.locator('#digital-terminal-out').click();await expect(page.locator(id('notice'))).toContainText('断电');await expect(page.locator(id('wire-list')+' button')).toHaveCount(4);
 await page.locator(id('power')).click();await page.locator(id('example-return')).click();await page.locator(id('power')).click();await expect(raw).toHaveText('1');await expect(result).toHaveAttribute('data-status','incomplete');await expect(page.locator(root)).toHaveAttribute('data-flow','false');
 await page.locator(id('reset')).click();await page.locator(id('page13')).click();await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await expect(raw).toHaveText('1');
 await page.locator(id('voltage')).fill('2');await expect(raw).toHaveText('?');await expect(result).toHaveAttribute('data-status','undefined');await page.locator(id('voltage')).fill('1.5');await expect(raw).toHaveText('0');await page.locator(id('voltage')).fill('3');await expect(raw).toHaveText('1');
 await page.locator(id('power')).click();await page.locator(id('example-wetting')).click();await expect(result).toHaveAttribute('data-status','unsafe');await page.locator(id('power')).click();await expect(page.locator(root)).toHaveAttribute('data-power','false');await expect(page.locator(id('notice'))).toContainText('损坏');
 await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.locator(id('voltage')).fill('24');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await mkdir('screenshots',{recursive:true});await page.locator(root).screenshot({path:`screenshots/digital-input-${mode}.png`});
});
test('manual terminal wiring and explicit error feedback work with keyboard',async({page})=>{await open(page);for(const [a,b] of [['out','input'],['common','ground'],['plus','wet'],['minus','ground']]){await page.locator(`[data-digital-terminal="${a}"]`).first().focus();await page.keyboard.press('Enter');await page.locator(`[data-digital-terminal="${b}"]`).first().focus();await page.keyboard.press('Enter');}await expect(page.locator(id('wire-list')+' button')).toHaveCount(4);await page.locator('[data-digital-terminal="plus"]').first().click();await page.locator('[data-digital-terminal="input"]').first().click();await expect(page.locator(id('notice'))).toContainText('本实验');await page.locator(id('power')).click();await expect(page.locator(id('raw'))).toHaveText('1');});
test('flow stops for hidden route, background document and reduced motion',async({page})=>{await open(page);await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.locator(id('contact')).click();await page.locator(id('animate')).click();await expect(page.locator(root)).toHaveAttribute('data-playing','true');await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator(root)).toHaveAttribute('data-playing','false');await expect(page.locator(id('animate'))).toBeDisabled();await page.locator(id('step')).click();await expect(page.locator(root)).toHaveAttribute('data-step','1');await expect(page.locator(id('scene'))).toHaveAttribute('data-flow','true');await page.emulateMedia({reducedMotion:'no-preference'});await page.locator(id('animate')).click();await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator(root)).toHaveAttribute('data-playing','false');await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await page.locator(id('animate')).click();await page.locator('#mode-generic').click();await expect(page.locator(root)).toBeHidden();await expect(page.locator(root)).toHaveAttribute('data-playing','false');});
test('slide13 direct link selects active source and slide14 selects dry contact',async({page})=>{await open(page,'#rtds-presentation-13');await expect(page.locator(root)).toHaveAttribute('data-mode','wet');await page.locator(id('page14')).click();await expect(page.locator(root)).toHaveAttribute('data-mode','dry');});

test('3D projected supply labels stay separate on desktop and mobile',async({page})=>{
 for(const [name,width,height] of [['desktop',1440,1050],['mobile',390,844]]){
  await page.setViewportSize({width,height});await page.goto('./#generic');await open(page);await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');await expect(page.locator(id('pin-plus'))).toBeVisible();
  const label=await page.locator(id('label-supplyLabel')).boundingBox();
  for(const pin of ['plus','minus']){const b=await page.locator(id('pin-'+pin)).boundingBox();expect(Math.min(label.x+label.width,b.x+b.width)-Math.max(label.x,b.x)<=0||Math.min(label.y+label.height,b.y+b.height)-Math.max(label.y,b.y)<=0).toBe(true);}
  await page.locator(id('reset')).click();await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.locator(id('contact')).click();await page.locator(id('step')).click();await expect(page.locator(id('scene'))).toHaveAttribute('data-flow','true');await mkdir('screenshots',{recursive:true});await page.locator(root).screenshot({path:`screenshots/digital-input-dry-${name}.png`});
 }
});
test('3D scene view and rendered frames respect inactive mode',async({page})=>{
 await open(page);const scene=page.locator(id('scene'));await expect(scene).toHaveAttribute('data-loaded','true');await expect(scene).toHaveAttribute('data-mode','dry');await page.locator(id('view-in')).click();await expect(scene).toHaveAttribute('data-zoom','1.200');await page.locator(id('view-reset')).click();await expect(scene).toHaveAttribute('data-zoom','1.000');await page.locator(id('page13')).click();await expect(scene).toHaveAttribute('data-mode','wet');await page.locator('#mode-generic').click();await expect(scene).toHaveAttribute('data-active','false');const frames=await scene.getAttribute('data-frames');await page.waitForTimeout(160);await expect(scene).toHaveAttribute('data-frames',frames);
});

test('hash navigation cannot silently rewire a powered input lab',async({page})=>{
 await open(page);await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.evaluate(()=>{location.hash='#rtds-presentation-13';});await expect(page.locator(root)).toHaveAttribute('data-mode','dry');await expect(page.locator(root)).toHaveAttribute('data-power','true');await expect(page.locator(id('wire-list')+' button')).toHaveCount(4);await expect(page.locator(id('notice'))).toContainText('断电');await page.locator(id('power')).click();await page.locator(id('page13')).click();await expect(page.locator(root)).toHaveAttribute('data-mode','wet');
});
test('runtime WebGL loss stops flow and offers an honest recoverable fallback',async({page})=>{
 await open(page);await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.locator(id('contact')).click();await page.locator(id('animate')).click();
 await page.locator(id('scene')+' canvas').evaluate(canvas=>{const gl=canvas.getContext('webgl2');const extension=gl.getExtension('WEBGL_lose_context');if(!extension)throw Error('Required WebGL loss extension unavailable');extension.loseContext();});
 await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','error');await expect(page.locator(root)).toHaveAttribute('data-playing','false');await expect(page.locator(id('animate'))).toBeDisabled();await expect(page.locator(id('retry'))).toBeVisible();await page.locator(id('retry')).click();await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');await expect(page.locator(id('raw'))).toHaveText('0');await expect(page.locator(id('scene')+' canvas')).toHaveCount(1);
});

test('Phoenix Contact exterior examples are distinguishable from the separate contact schematic',async({page})=>{
 for(const [view,width,height] of [['desktop',1440,1050],['mobile',390,844]]){
  await page.setViewportSize({width,height});await open(page,'#rtds-presentation-14');await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');
  await expect(page.locator(id('reference-relay'))).toHaveAttribute('href',/2966265$/);
  await expect(page.locator(id('reference-supply'))).toHaveAttribute('href',/2902991$/);
  await expect(page.locator(id('schematic'))).toHaveAttribute('data-closed','false');
  await page.locator(id('example-correct')).click();await page.locator(id('power')).click();await page.locator(id('contact')).click();
  await expect(page.locator(id('schematic'))).toHaveAttribute('data-closed','true');
  await expect(page.locator(id('raw'))).toHaveText('0');
  await mkdir('screenshots',{recursive:true});await page.locator('.digital-visual').screenshot({path:`screenshots/digital-input-phoenix-${view}.png`});
  await page.locator(id('power')).click();await page.locator(id('page13')).click();await expect(page.locator(id('schematic'))).toBeHidden();
 }
});

test('P13 shows the photographed Siemens exterior separately from virtual threshold nodes',async({page})=>{
 await open(page,'#rtds-presentation-13');
 await expect(page.locator(id('scene'))).toHaveAttribute('data-loaded','true');
 await expect(page.locator(id('reference-plc'))).toHaveAttribute('href',/6es7212-1ae40-0xb0$/);
 await expect(page.locator(id('plc-refs'))).toContainText('标称 24 V 晶体管输出');
 await expect(page.locator(id('pin-out'))).toHaveText('OUT 模拟节点');
 await expect(page.locator(id('wire-list')+' button')).toHaveCount(0);
 await page.locator(id('example-correct')).click();
 await page.locator(id('power')).click();
 await page.locator(id('voltage')).fill('2');
 await expect(page.locator(id('raw'))).toHaveText('?');
 await page.locator(id('voltage')).fill('3');
 await expect(page.locator(id('raw'))).toHaveText('1');
 await page.locator(id('power')).click();
 await page.locator(id('page14')).click();
 await expect(page.locator(id('reference-plc'))).toBeHidden();
 await expect(page.locator(id('reference-relay'))).toBeVisible();
});

for(const width of [1280,390])test(`GTDI factory relay inspection is isolated and restores the wired bench at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:880});await open(page,'#rtds-presentation-14');
 const stage=page.locator(id('scene')),inspect=page.locator(id('view-relay'));
 await expect(stage).toHaveAttribute('data-loaded','true');
 await page.locator(id('example-correct')).click();await page.locator(id('power')).click();
 await expect(page.locator(id('raw'))).toHaveText('1');
 await inspect.click();await expect(inspect).toHaveAttribute('aria-pressed','true');
 await expect(stage).toHaveAttribute('data-view','relay');
 await expect(page.locator('#digital-pin-out')).toBeHidden();
 await expect(page.locator(id('relay-photo'))).toHaveAttribute('href',/27958/);
 await mkdir('screenshots',{recursive:true});await stage.screenshot({path:`screenshots/gtdi-2966265-${width}.png`});
 await expect(page.locator(id('raw'))).toHaveText('1');
 await inspect.click();await expect(stage).toHaveAttribute('data-view','front');
 await expect(page.locator(id('wire-list')+' button')).toHaveCount(4);
 await page.locator(id('contact')).click();await expect(page.locator(id('raw'))).toHaveText('0');
 await page.locator(id('reset')).click();await inspect.click();await expect(stage).toHaveAttribute('data-view','relay');
 await page.locator(id('page13')).click();await expect(stage).toHaveAttribute('data-view','front');await expect(inspect).toBeHidden();
});

for(const width of [1280,390])test(`UNO 2902991 isolated inspection preserves the GTDI bench at ${width}`,async({page})=>{
 await page.setViewportSize({width,height:880});await open(page,'#rtds-presentation-14');
 const stage=page.locator(id('scene')),inspect=page.locator(id('view-supply'));
 await expect(stage).toHaveAttribute('data-loaded','true');
 await page.locator(id('example-correct')).click();
 await page.locator(id('power')).click();
 await inspect.click();await expect(inspect).toHaveAttribute('aria-pressed','true');
 await expect(stage).toHaveAttribute('data-view','supply');await expect(page.locator(id('pin-plus'))).toBeHidden();
 await expect(page.locator(id('supply-photo'))).toHaveAttribute('href',/120484/);
 await mkdir('screenshots',{recursive:true});await stage.screenshot({path:`screenshots/gtdi-2902991-${width}.png`});
 await expect(page.locator(id('raw'))).toHaveText('1');
 await inspect.click();await expect(stage).toHaveAttribute('data-view','front');
 await expect(page.locator(id('wire-list')+' button')).toHaveCount(4);
 await page.locator(id('reset')).click();await inspect.click();await page.locator(id('page13')).click();
 await expect(inspect).toBeHidden();await expect(stage).toHaveAttribute('data-view','front');
});

import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
import {selectPhysical} from './rtds-test-helpers.js';
const lesson='#rtds-analog-lesson';
async function ready(page){await page.goto('./#rtds-hardware-novacor-2.0');await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','true');await page.locator('[data-group="analogue"]').click();await page.locator('#rtds-open-analog').click();await expect(page.locator('#analog-heading')).toBeFocused();await expect.poll(async()=>Number(await page.locator('#analog-model-scene').getAttribute('data-frames'))).toBeGreaterThan(0);
 // Let the real contextual smooth scroll reach its clamped target before freezing time.
 await expect.poll(()=>page.evaluate(()=>{const section=document.getElementById('rtds-analog-lesson'),heading=document.getElementById('analog-heading').getBoundingClientRect(),note=document.querySelector('.analog-rms-note').getBoundingClientRect(),margin=parseFloat(getComputedStyle(section).scrollMarginTop)||0,target=Math.max(0,Math.min(section.getBoundingClientRect().top+scrollY-margin,document.documentElement.scrollHeight-innerHeight));return Math.abs(scrollY-target)<2&&heading.top>=0&&note.bottom<=innerHeight;})).toBe(true);
 await viewportEssentials(page,'entry');
}
// install() alone still advances in real time. Pause before sampling short approach phases.
async function controlledClock(page){await page.clock.install();await page.clock.pauseAt(await page.evaluate(()=>Date.now()+1000));await page.clock.runFor(50);}
// Center the real mobile scroll viewport, rather than leaving a fractional edge
// at y≈0 after nearest scrolling. Keep the later painted-content bounds strict.
async function centerMobileViewport(page,selector){
 const node=page.locator(selector),measure=()=>node.evaluate(n=>{
  const b=n.getBoundingClientRect(),p=document.querySelector('.rtds-pip'),r=p.getBoundingClientRect();
  return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right,bottom:b.bottom,docTop:b.top+scrollY,scrollY,documentHeight:document.documentElement.scrollHeight,viewportWidth:innerWidth,viewportHeight:innerHeight,target:Math.max(0,Math.min(b.top+scrollY+(b.height-innerHeight)/2,document.documentElement.scrollHeight-innerHeight)),capable:document.body.classList.contains('rtds-pip-capable'),expectedCapable:matchMedia('(min-width:1024px)').matches,pipState:p.dataset.state,pipHidden:p.hidden,pipLeft:r.left,pipTop:r.top,pipRight:r.right,pipBottom:r.bottom};
 });
 const stable=(a,b)=>['x','y','width','height','docTop','scrollY','documentHeight'].every(k=>Math.abs(a[k]-b[k])<.25)&&a.capable===b.capable&&a.pipState===b.pipState;
 let evidence;
 try{await expect.poll(async()=>{
  // Viewport resize and PiP's eligibility update are RAF-driven. Center only
  // after the responsive document layout has settled.
  await page.clock.runFor(50);const first=await measure();
  await page.clock.runFor(50);const before=await measure();
  evidence={selector,first,before};
  if(!stable(first,before)||before.capable!==before.expectedCapable)return false;
  await node.evaluate(n=>n.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}));
  await page.clock.runFor(50);const placed=await measure();
  await page.clock.runFor(50);const settled=await measure();
  evidence={...evidence,placed,settled};
  const inside=settled.x>=0&&settled.y>=0&&settled.right<=settled.viewportWidth&&settled.bottom<=settled.viewportHeight;
  const unobscured=settled.pipHidden||settled.right<=settled.pipLeft||settled.x>=settled.pipRight||settled.bottom<=settled.pipTop||settled.y>=settled.pipBottom;
  return stable(placed,settled)&&settled.capable===settled.expectedCapable&&Math.abs(settled.scrollY-settled.target)<1&&inside&&(settled.expectedCapable||unobscured);
 }).toBe(true);}finally{await test.info().attach(`mobile-scroll-${selector.replace(/[^a-z0-9-]/g,'')}-${evidence?.before?.viewportWidth}`,{body:Buffer.from(JSON.stringify(evidence,null,2)),contentType:'application/json'});}
}
async function viewportEssentials(page,label,{unobscured=false}={}){
 let evidence;
 await expect.poll(async()=>{evidence=await page.evaluate(unobscured=>{
  const selectors=['#analog-heading','#analog-play','#analog-model-scene canvas','#analog-output-anchor-label','#analog-ground-anchor-label','.analog-meter','#analog-red-probe','#analog-black-probe','#analog-red-wire','#analog-black-wire','#analog-source-wave','#analog-output-wave','#analog-source-value','#analog-output-value','.analog-card h4','.analog-wave-axis','.analog-wave-time','.analog-fpao-path img','.analog-fpao-path b','.analog-rms-note'];
  if(!document.getElementById('analog-pause').hidden)selectors.push('#analog-pause');
  const rect=b=>({left:b.left,top:b.top,right:b.right,bottom:b.bottom,width:b.width,height:b.height});
  const panel=document.querySelector('.rtds-pip'),pip=rect(panel.getBoundingClientRect()),items=[],violations=[];
  for(const selector of selectors){const nodes=[...document.querySelectorAll(selector)];if(!nodes.length)violations.push({selector,reason:'missing'});
   for(const n of nodes){const raw=rect(n.getBoundingClientRect());let pad=0;
    // SVG geometry bounds exclude stroke: these vertical probes have geometric width 0.
    // Conservatively include the real painted stroke, scaled into screen pixels.
    if(n.matches('.analog-probe,.analog-wire'))for(const path of n.matches('path')?[n]:n.querySelectorAll('path')){const m=path.getScreenCTM();if(m)pad=Math.max(pad,parseFloat(getComputedStyle(path).strokeWidth)/2*Math.max(Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)));}
    const painted={left:raw.left-pad,right:raw.right+pad,top:raw.top-pad,bottom:raw.bottom+pad,width:raw.width+2*pad,height:raw.height+2*pad};
    const overlap=!panel.hidden&&painted.left<pip.right&&painted.right>pip.left&&painted.top<pip.bottom&&painted.bottom>pip.top;
    const visible=!n.closest('[hidden]')&&getComputedStyle(n).visibility!=='hidden'&&getComputedStyle(n).opacity!=='0';
    const item={selector,id:n.id,raw,strokePad:pad,painted,overlap,visible};items.push(item);
    if(!visible||painted.width<=0||painted.height<=0||painted.left<0||painted.right>innerWidth||painted.top<0||painted.bottom>innerHeight||(unobscured&&overlap))violations.push(item);
   }
  }
  return{viewport:{width:innerWidth,height:innerHeight},pip,pipHidden:panel.hidden,unobscured,items,violations};
 },unobscured);return evidence.violations;}).toEqual([]);
 await test.info().attach(`viewport-bounds-${label}`,{body:Buffer.from(JSON.stringify(evidence,null,2)),contentType:'application/json'});
}
async function contact(page){await page.locator('#analog-play').click();await page.clock.runFor(1200);await page.locator('#analog-pause').click();await expect(page.locator('#analog-meter-value')).toHaveText('3.54');}
async function shot(page,name,viewport=false){await mkdir('screenshots',{recursive:true});if(viewport)await page.screenshot({path:`screenshots/novacor-compact-${name}.png`,fullPage:false});else await page.locator(lesson).screenshot({path:`screenshots/novacor-compact-${name}.png`});}
async function aligned(page){await expect.poll(()=>page.evaluate(()=>Math.max(...[['red','analog-output-socket'],['black','analog-ground-socket']].map(([color,id])=>{const p=new DOMPoint(0,0).matrixTransform(document.getElementById(`analog-${color}-probe`).getScreenCTM()),b=document.getElementById(id).getBoundingClientRect();return Math.hypot(p.x-b.x-b.width/2,p.y-b.y-b.height/2);} )))).toBeLessThan(1.5);}
async function inspectButton(page){await page.locator('.analog-evidence summary').click();await page.locator('#analog-inspect-output').click();}
async function modelEvidence(page,name){const png=await page.locator('#analog-model-scene canvas').screenshot();const fraction=await page.evaluate(async base64=>{const image=new Image();image.src=`data:image/png;base64,${base64}`;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);const bytes=ctx.getImageData(0,0,c.width,c.height).data;let pixels=0;for(let i=0;i<bytes.length;i+=4){const max=Math.max(bytes[i],bytes[i+1],bytes[i+2]),min=Math.min(bytes[i],bytes[i+1],bytes[i+2]);if(bytes[i+3]>200&&max<180&&max-min<35)pixels++;}return pixels/(c.width*c.height);},png.toString('base64'));expect(fraction,'nonempty rendered model region; screenshot is composited, not raw framebuffer').toBeGreaterThan(.05);await mkdir('screenshots',{recursive:true});await page.locator('#analog-bench').screenshot({path:`screenshots/novacor-compact-bench-${name}.png`});}

for(const [width,height]of [[1366,768],[1440,900]])test(`real wiring, meter, waves and FPAO fill the ${width}×${height} viewport while contextual teaching automatically yields PiP without reserving width`,async({page})=>{
  await page.setViewportSize({width,height});await ready(page);await expect.poll(async()=>(await page.locator(lesson).boundingBox()).y).toBeLessThan(200);await controlledClock(page);await expect(page.locator('.rtds-pip')).toBeHidden();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-view','detail');await expect(page.locator('#analog-step,#analog-restart,[data-analog-stage],#rtds-signal-flow')).toHaveCount(0);await expect(page.locator('#analog-meter-value')).toHaveText('— —');await expect(page.locator('#analog-output-wave')).toBeVisible();await viewportEssentials(page,'ready');await shot(page,`ready-viewport-${width}x${height}`,true);
  const geometry=()=>page.locator(lesson).evaluate(n=>{const r=n.getBoundingClientRect(),p=n.parentElement.getBoundingClientRect();return {x:r.x,top:r.top,width:r.width,height:r.height,scrollY,right:r.right,parentRight:p.right,marginRight:parseFloat(getComputedStyle(n).marginRight)};});
  const full=await geometry();expect(full.marginRight).toBe(0);expect(Math.abs(full.right-full.parentRight)).toBeLessThan(1);
  async function unchanged(){const now=await geometry();for(const key of ['x','top','width','height','scrollY'])expect(Math.abs(now[key]-full[key]),`lesson ${key} remains stable`).toBeLessThan(1);}
  await unchanged();await viewportEssentials(page,'automatic-yield',{unobscured:true});await shot(page,`unobscured-viewport-${width}x${height}`,true);
  await contact(page);await aligned(page);await viewportEssentials(page,'contact');
  expect((await page.locator('#analog-model-scene canvas').boundingBox()).width).toBeGreaterThan(300);expect((await page.locator('#analog-source-wave').boundingBox()).width).toBeGreaterThan(180);expect((await page.locator('.analog-fpao-path img').boundingBox()).width).toBeGreaterThanOrEqual(80);
  for(const s of ['.analog-anchor-label','.analog-wave-axis','.analog-fpao-path b','.analog-card h4','#analog-meter-status'])expect(await page.locator(s).first().evaluate(n=>parseFloat(getComputedStyle(n).fontSize))).toBeGreaterThanOrEqual(12);await shot(page,`contact-viewport-${width}x${height}`,true);
});

test('one click starts both waveforms and probes together; replay, pause and terminal RMS need no chapter clicks',async({page})=>{
 await ready(page);await controlledClock(page);const a=page.locator('#analog-source-cursor'),probe=page.locator('#analog-red-probe'),before=await probe.getAttribute('transform');await page.locator('#analog-play').click();await page.clock.runFor(400);await expect(a).not.toHaveAttribute('x1','0');expect(await page.evaluate(()=>document.getElementById('analog-source-cursor').getAttribute('x1')===document.getElementById('analog-output-cursor').getAttribute('x1'))).toBe(true);expect(await probe.getAttribute('transform')).not.toBe(before);await expect(page.locator(lesson)).toHaveAttribute('data-probes-connected','false');await expect(page.locator('#analog-meter-value')).toHaveText('— —');await expect(page.locator('#analog-meter-status')).toHaveText('表笔正在接近');await viewportEssentials(page,'approach-400ms');await shot(page,'simultaneous-approach-400ms',true);
 await page.clock.runFor(800);await expect(page.locator('#analog-meter-value')).toHaveText('3.54');await aligned(page);await page.locator('#analog-pause').click();const elapsed=await page.locator(lesson).getAttribute('data-elapsed'),value=await page.locator('#analog-output-value').textContent();await page.clock.runFor(800);await expect(page.locator(lesson)).toHaveAttribute('data-elapsed',elapsed);await expect(page.locator('#analog-output-value')).toHaveText(value);await viewportEssentials(page,'sample-a');await shot(page,'simultaneous-contact-sample-a',true);
 await page.locator('#analog-pause').click();await page.clock.runFor(700);await expect(page.locator('#analog-output-value')).not.toHaveText(value);await expect(page.locator('#analog-meter-value')).toHaveText('3.54');await page.locator('#analog-pause').click();await viewportEssentials(page,'sample-b');await shot(page,'simultaneous-contact-sample-b',true);
 await page.locator('#analog-play').click();await expect(page.locator(lesson)).toHaveAttribute('data-elapsed','0');await expect(page.locator(lesson)).toHaveAttribute('data-playing','true');await expect(page.locator('#analog-meter-value')).toHaveText('— —');await page.clock.runFor(8500);await expect(page.locator(lesson)).toHaveAttribute('data-elapsed','8000');await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');await expect(page.locator('#analog-pause')).toBeHidden();await expect(page.locator('#analog-play')).toHaveText('↻ 重放');await expect(page.locator('#analog-meter-value')).toHaveText('3.54');await page.locator('#analog-play').click();await expect(page.locator(lesson)).toHaveAttribute('data-elapsed','0');
});

test('mobile and tablet stack readable real wiring and both signals without horizontal overflow or false probe contacts',async({page})=>{
 await ready(page);await controlledClock(page);await contact(page);
 for(const width of [320,390,768,1024]){const frames=Number(await page.locator('#analog-model-scene').getAttribute('data-frames'));await page.setViewportSize({width,height:1000});
  // A long element screenshot can composite offscreen WebGL as blank. Prove the live
  // phone/tablet viewport after resize + natural scroll, with a fresh rendered frame.
  await centerMobileViewport(page,'#analog-bench');await expect.poll(async()=>{await page.clock.runFor(50);return Number(await page.locator('#analog-model-scene').getAttribute('data-frames'));}).toBeGreaterThan(frames);await page.clock.runFor(100);await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();await aligned(page);await expect(page.locator('#analog-meter-value')).toHaveText('3.54');await expect(page.locator('#analog-output-socket')).toHaveAttribute('data-endpoint','novacor-2.0-2023.ao1');await expect(page.locator('#analog-ground-socket')).toHaveAttribute('data-endpoint','novacor-2.0-2023.gnd1');
  for(const id of ['analog-play','analog-pause','analog-model-front','analog-model-detail']){const box=await page.locator('#'+id).boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);}const gain=await page.locator('.analog-fpao-path>div').boundingBox(),icon=await page.locator('.analog-fpao-path figure').boundingBox();expect(gain.x+gain.width).toBeLessThanOrEqual(icon.x);
  const bench=await page.locator('#analog-bench').boundingBox();expect(bench.y).toBeGreaterThanOrEqual(0);expect(bench.y+bench.height).toBeLessThanOrEqual(1000);await modelEvidence(page,`stacked-${width}`);await shot(page,`mobile-wiring-viewport-${width}`,true);
  await centerMobileViewport(page,'.analog-signals');const signals=await page.locator('.analog-signals').boundingBox();expect(signals.y).toBeGreaterThanOrEqual(0);expect(signals.y+signals.height).toBeLessThanOrEqual(1000);await shot(page,`mobile-signals-viewport-${width}`,true);
 }
});

test('removed 05 leaves the generic wiring lab, catalog, contextual entry and PiP unaffected',async({page})=>{
 await page.goto('./');await expect(page.locator('#scene')).toHaveAttribute('data-loaded','true');await page.locator('#port-out').click();await page.locator('#port-ch1').click();await page.locator('#mode-rtds').click();await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');await page.locator('[data-group="analogue"]').click();await page.locator('#rtds-open-analog').click();await expect(page.locator('#analog-heading')).toBeFocused();await expect(page.locator('#rtds-signal-flow,[id^="flow-"]')).toHaveCount(0);await expect(page.locator('#rtds-library-count')).toContainText('23 个版本条目 / 7 个 3D');
 await inspectButton(page);await expect(page.locator('#rtds-scene')).toHaveAttribute('data-highlight-ids','novacor-2.0-2023.ao1');await expect(page.locator('#analog-inspect-status')).toContainText('不验证');await page.locator('#analog-play').click();await page.locator('[data-variant="gtdi-v2"]').click();await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');await expect(page.locator('#rtds-open-analog')).toHaveCount(0);await expect(page.locator(lesson)).toBeHidden();await page.locator('[data-variant="novacor-2.0"]').click();await page.locator('#analog-play').click();await page.locator('#mode-generic').click();await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');await expect(page.locator('#scene')).toHaveAttribute('data-connection','out-ch1');await expect(page.locator('#send-pulse')).toBeEnabled();await page.locator('#send-pulse').click();await page.locator('#mode-rtds').click();await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');
});

test('real chassis, contact anchors and same canvas survive inspection camera changes',async({page})=>{
 await ready(page);await controlledClock(page);await contact(page);const original=await page.locator('#analog-model-scene').getAttribute('data-instance');await modelEvidence(page,'closeup');const before=await page.locator('#analog-output-socket').getAttribute('style'),box=await page.locator('#analog-model-scene canvas').boundingBox();await page.mouse.move(box.x+box.width*.45,box.y+box.height*.45);await page.mouse.down();await page.mouse.move(box.x+box.width*.50,box.y+box.height*.48,{steps:8});await page.mouse.up();await page.clock.runFor(100);await expect(page.locator('#analog-output-socket')).not.toHaveAttribute('style',before);await aligned(page);await modelEvidence(page,'after-orbit');await page.locator('#analog-model-front').click();await page.clock.runFor(100);await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-view','front');await modelEvidence(page,'whole-front');await page.locator('#analog-model-detail').click();await page.clock.runFor(100);await aligned(page);await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-instance',original);await expect(page.locator('#analog-model-scene canvas')).toHaveCount(1);
});

test('keyboard and reduced motion preserve synchronized values while hidden documents pause honestly',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await ready(page);await controlledClock(page);await page.locator('#analog-play').focus();await page.keyboard.press('Enter');await expect(page.locator(lesson)).toHaveAttribute('data-probes-connected','true');await expect(page.locator('#analog-meter-value')).toHaveText('3.54');await page.clock.runFor(1100);await expect(page.locator('#analog-source-value')).toHaveText('+311.13 V');await expect(page.locator('#analog-output-value')).toHaveText('+5.00 V');await shot(page,'reduced-motion',true);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');const t=await page.locator(lesson).getAttribute('data-elapsed');await page.clock.runFor(1500);await expect(page.locator(lesson)).toHaveAttribute('data-elapsed',t);await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await expect(page.locator(lesson)).toHaveAttribute('data-playing','false');
 await page.locator('[data-variant="gtdi-v2"]').click();await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');await page.locator('[data-variant="novacor-2.0"]').click();await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');await page.route('**/assets/rtds/novacor-2.0-2023.glb',route=>route.abort());await inspectButton(page);await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','error');await expect(page.locator('#analog-inspect-status')).toContainText('未能定位');await expect(page.locator('#analog-meter-value')).toHaveText('3.54');
});

test('failed real-model loads never fall back to fake hardware, retry reuses one active canvas',async({page})=>{
 await page.goto('./');await page.route('**/assets/rtds/novacor-2.0-2023.glb',route=>route.abort());await page.locator('#mode-rtds').click();await page.locator('[data-variant="novacor-2.0"]').click();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','error');await expect(page.locator('#analog-model-loading')).toContainText('不会用抽象面板替代');await expect(page.locator('#analog-model-scene canvas')).toHaveCount(0);await controlledClock(page);await page.locator('#analog-play').click();await page.clock.runFor(1200);await page.locator('#analog-pause').click();await expect(page.locator('#analog-meter-value')).toHaveText('— —');await expect(page.locator('#analog-probe-overlay')).toBeHidden();await page.unroute('**/assets/rtds/novacor-2.0-2023.glb');await page.locator('#analog-model-retry').click();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','true');await page.clock.runFor(100);await expect(page.locator('#analog-model-scene canvas')).toHaveCount(1);await expect(page.locator('#analog-meter-value')).toHaveText('3.54');const identity=await page.locator('#analog-model-scene').getAttribute('data-instance');await page.locator('#mode-generic').click();const frames=await page.locator('#analog-model-scene').getAttribute('data-frames');await page.clock.runFor(200);await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-frames',frames);await page.locator('#mode-rtds').click();await page.locator('[data-variant="novacor-2.0"]').click();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-instance',identity);
});

test('late real-model completion stays inactive after generic-mode and document-hidden interruption',async({page})=>{
 for(const interruption of ['generic','document-hidden']){await page.goto('./');let release;const gate=new Promise(resolve=>{release=resolve;});await page.route('**/assets/rtds/novacor-2.0-2023.glb',async route=>{await gate;await route.continue();});await page.locator('#mode-rtds').click();await page.locator('[data-variant="novacor-2.0"]').click();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','loading');if(interruption==='generic')await page.locator('#mode-generic').click();else await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});release();await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','true');const before=await page.locator('#analog-model-scene').getAttribute('data-frames');await page.waitForTimeout(250);expect(await page.locator('#analog-model-scene').getAttribute('data-frames')).toBe(before);expect(Number(before||0)).toBe(0);await page.unroute('**/assets/rtds/novacor-2.0-2023.glb');if(interruption==='generic')await page.locator('#mode-rtds').click();else await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'));});await page.locator('#analog-model-scene').scrollIntoViewIfNeeded();await expect.poll(async()=>Number(await page.locator('#analog-model-scene').getAttribute('data-frames'))).toBeGreaterThan(0);await expect(page.locator('#analog-model-scene canvas')).toHaveCount(1);}
});

test('optional library inspection cannot overwrite a newer same-model physical interface choice',async({page})=>{
 await ready(page);let release,seen;const hold=new Promise(r=>release=r),requested=new Promise(r=>seen=r);let calls=0;await page.route('**/assets/rtds/novacor-2.0-2023.glb',async route=>{if(++calls===1){seen();await hold;}await route.continue();});await inspectButton(page);await requested;await page.locator('[data-variant="novacor-2.0"]').click();await expect(page.locator('[data-group="analogue"]')).toBeVisible();await page.locator('[data-group="analogue"]').click();await selectPhysical(page,'novacor-2.0-2023.ao2');release();await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');await page.waitForLoadState('networkidle');await expect(page.locator('#rtds-scene')).toHaveAttribute('data-highlight-ids','novacor-2.0-2023.ao2');await expect(page.locator('#rtds-scene canvas')).toHaveCount(1);
});

test('87V keeps the four front jacks and ends the unchanged lesson wires on COM and V at desktop and mobile widths',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [1366,390]){
  await page.setViewportSize({width,height:950});
  await page.goto('./#rtds-analog');
  await expect(page.locator('#analog-model-scene')).toHaveAttribute('data-loaded','true');
  const meter=page.locator('.analog-meter');
  await expect(meter.locator('[data-meter-model="fluke-87v-2074974"]')).toBeVisible();
  const boot=meter.locator('#analog-meter-side path[stroke]');
  expect(await boot.count()).toBeGreaterThan(100);
  await expect(boot.first()).toHaveAttribute('fill',/^hsl\(42 /);
  const jacks=meter.locator('[data-meter-jack]');
  expect(await jacks.evaluateAll(nodes=>nodes.map(n=>n.dataset.meterJack))).toEqual(['A','mA/µA','COM','V/Ω']);
  const positions=await jacks.evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().left));
  expect(positions).toEqual([...positions].sort((a,b)=>a-b));
  const face=await meter.locator('[data-meter-model]').boundingBox();
  expect(face.width/face.height).toBeGreaterThan(.47);
  expect(face.width/face.height).toBeLessThan(.56);
  await expect(meter.getByRole('link',{name:/原厂照片/})).toHaveAttribute('href',/^https:\/\/www\.fluke\.com\//);
  await page.locator('#analog-play').click();
  await expect(page.locator('#analog-meter-value')).toHaveText('3.54');
  await expect.poll(()=>page.evaluate(()=>Math.max(...[['black','com'],['red','v']].map(([color,jack])=>{
   const w=document.getElementById('analog-'+color+'-wire'),p=w.getPointAtLength(w.getTotalLength()),a=new DOMPoint(p.x,p.y).matrixTransform(w.getScreenCTM());
   const b=document.getElementById('analog-meter-'+jack).getBoundingClientRect();
   return Math.hypot(a.x-b.x-b.width/2,a.y-b.y-b.height/2);
  })))).toBeLessThan(1.5);
  await aligned(page);
 }
});

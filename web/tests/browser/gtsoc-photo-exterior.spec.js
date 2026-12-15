import {test,expect} from '@playwright/test';
const optical='/models/photo-bench/gtsoc-v2-optical.glb';
const bbox='/models/photo-bench/imperix-bbox-rcp.glb';
const copper='/assets/rtds/gtsoc-v2-2a-copper16.glb';
for(const width of [1200,390])test('P36 optical exteriors correspond to both named devices at '+width,async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width,height:1000});
 const fetched=new Set();
 page.on('response',r=>{if(r.ok())fetched.add(new URL(r.url()).pathname);});
 await page.goto('./#rtds-presentation-36');
 // GitHub Pages mounts this site below the repository path.
 const assetPath=(path)=>new URL('.'+path,page.url()).pathname;
 const bench=page.locator('.gtsoc-bench'),stage=bench.locator('.gtsoc-stage');
 await expect(stage).toHaveAttribute('data-loaded','true');
 await expect(stage).toHaveAttribute('data-asset','gtsoc-optical-bbox-rcp-glbs');
 expect(fetched.has(assetPath(optical))).toBe(true);
 expect(fetched.has(assetPath(bbox))).toBe(true);
 await expect(stage).toHaveAttribute('data-anchor-scope','functional-groups-no-insertion');
 await expect(stage).toHaveAttribute('data-wires','0');
 await bench.locator('[data-gtsoc-connect]').click();
 await expect(bench).toHaveAttribute('data-status','ready');
 await expect(stage).toHaveAttribute('data-wires','1');
 await bench.locator('[data-gtsoc="app"]').selectOption('sv');
 await expect(stage).toHaveAttribute('data-asset','gtsoc-copper16-glb');
 expect(fetched.has(assetPath(copper))).toBe(true);
 await expect(stage).toHaveAttribute('data-wires','0');
 await bench.locator('[data-gtsoc="app"]').selectOption('mmc');
 await expect(stage).toHaveAttribute('data-asset','gtsoc-optical-bbox-rcp-glbs');
 await expect(stage.locator('canvas')).toHaveCount(1);
});

test('P36 model failure shows retry without losing the selected connection',async({page})=>{
 test.setTimeout(90000);
 await page.route('**'+bbox,route=>route.abort('failed'));
 await page.goto('./#rtds-presentation-36');
 const bench=page.locator('.gtsoc-bench'),stage=bench.locator('.gtsoc-stage'),retry=bench.locator('[data-gtsoc-retry]');
 await expect(retry).toBeVisible();
 await expect(stage).toHaveAttribute('data-loaded','false');
 expect(await stage.locator('canvas').count()).toBe(0);
 await bench.locator('[data-gtsoc-connect]').click();
 await expect(bench).toHaveAttribute('data-status','ready');
 await expect(bench.locator('[data-gtsoc-play]')).toBeDisabled();
 await page.unroute('**'+bbox);
 await retry.click();
 await expect(stage).toHaveAttribute('data-loaded','true');
 await expect(stage).toHaveAttribute('data-asset','gtsoc-optical-bbox-rcp-glbs');
 await expect(stage).toHaveAttribute('data-wires','1');
 await expect(stage.locator('canvas')).toHaveCount(1);
});

for (const width of [1200,390]) test('P36 B-Box close-up offers the matching photo and preserves MMC at '+width,async({page})=>{
 test.setTimeout(90000);
 await page.setViewportSize({width,height:1000});
 await page.goto('./#rtds-presentation-36');
 const bench=page.locator('.gtsoc-bench'),stage=bench.locator('.gtsoc-stage'),button=bench.locator('[data-gtsoc-inspect]');
 await expect(stage).toHaveAttribute('data-loaded','true');
 await expect(stage).toHaveAttribute('data-view','bench');
 await expect(bench.getByRole('link',{name:'原厂同款实拍（第 5 页）'})).toHaveAttribute('href',/B-Box-RCP_upgradeKit\.pdf#page=5$/);
 await bench.locator('[data-gtsoc-connect]').click();
 await expect(stage).toHaveAttribute('data-wires','1');
 await button.focus();
 await page.keyboard.press('Enter');
 await expect(button).toHaveAttribute('aria-pressed','true');
 await expect(stage).toHaveAttribute('data-view','bbox-rear');
 await expect(bench.locator('[data-gtsoc-play]')).toBeDisabled();
 await expect(stage).toHaveAttribute('data-wires','1');
 await page.keyboard.press('Enter');
 await expect(stage).toHaveAttribute('data-view','bench');
 await expect(bench).toHaveAttribute('data-status','ready');
 await expect(bench.locator('[data-gtsoc-play]')).toBeEnabled();
 await bench.locator('[data-gtsoc="app"]').selectOption('sv');
 await expect(button).toBeHidden();
 await expect(stage).toHaveAttribute('data-view','bench');
});

for(const width of [1200,390])test('P36 MMC retains real hardware when only inactive SV asset fails '+width,async({page})=>{
 await page.setViewportSize({width,height:1000});
 await page.route('**/assets/rtds/gtsoc-v2-2a-copper16.glb',route=>route.abort());
 await page.goto('./#rtds-presentation-36');
 const b=page.locator('.gtsoc-bench'),s=b.locator('.gtsoc-stage');
 const app=b.locator('[data-gtsoc=app]');
 await expect(s).toHaveAttribute('data-asset','gtsoc-optical-bbox-rcp-glbs');
 await expect(s).toHaveAttribute('data-loaded','true');
 await app.selectOption('sv');
 await expect(b.locator('[data-gtsoc-retry]')).toBeVisible();
 await app.selectOption('mmc');
 await expect(s).toHaveAttribute('data-loaded','true');
 await expect(s).toHaveAttribute('data-model-count','2');
 await b.locator('[data-gtsoc-connect]').click();
 await expect(s).toHaveAttribute('data-wires','1');
});

test('P36 SV does not inherit a slow stale MMC error',async({page})=>{
 let enter,release;
 const started=new Promise(r=>{enter=r;});
 const pending=new Promise(r=>{release=r;});
 await page.route('**/models/photo-bench/imperix-bbox-rcp.glb',async route=>{enter();await pending;await route.abort();});
 await page.goto('./#rtds-presentation-36');
 const b=page.locator('.gtsoc-bench'),s=b.locator('.gtsoc-stage');
 const staleError=page.waitForEvent('requestfailed',{predicate:req=>new URL(req.url()).pathname.endsWith(bbox)});
 try{
  await started;
  await b.locator('[data-gtsoc=app]').selectOption('sv');
  await expect(s).toHaveAttribute('data-asset','gtsoc-copper16-glb');
  await expect(s).toHaveAttribute('data-loaded','true');
 }finally{release();}
 await staleError;
 await expect(b.locator('[data-gtsoc-retry]')).toBeHidden();
 await expect(s).toHaveAttribute('data-asset','gtsoc-copper16-glb');
 await expect(s).toHaveAttribute('data-loaded','true');
 await expect(s.locator('canvas')).toHaveCount(1);
});

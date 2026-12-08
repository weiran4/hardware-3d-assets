import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

for(const width of [1280,390])test('P39 breakout is photo-based and separate from analog and digital teaching wires '+width,async({page})=>{
 test.setTimeout(120000);
 await page.setViewportSize({width,height:1000});await page.goto('./#rtds-presentation-39');
 const analog=page.locator('.lightbench-bench'),digital=page.locator('.lightdio-bench');
 const qa=process.env.LIGHT_BREAKOUT_QA_DIR;
 if(qa)await mkdir(qa,{recursive:true});
 for(const [bench,prefix,modes] of [[analog,'lightbench',['ao','ai']],[digital,'lightdio',['di','do']]]){
  const stage=bench.locator('.lightbench-stage'),pick=id=>bench.locator(`[data-${prefix}="${id}"]`);
  const focus=bench.locator('[data-device-focus="winford"]'),all=bench.getByRole('button',{name:'查看全部',exact:true}),step=bench.locator(`[data-${prefix}-step]`);
  for(const mode of modes){
   await pick('mode').selectOption(mode);await stage.scrollIntoViewIfNeeded();
   await expect(stage).toHaveAttribute('data-breakout-view','exterior-and-schematic');
   await expect(bench.getByRole('link',{name:/BRKEAD25M-T.*实拍/})).toHaveAttribute('href','https://www.winford.com/products/pic/brkead25m-t_oh_large.jpg');
   const anchors=async()=>JSON.parse(await stage.getAttribute('data-anchor-world'));
   const a=await anchors(),xyz=xs=>xs.map(n=>+n.toFixed(4)),x=width===390?0:-.36,y=width===390?.12:-.10;
   expect(xyz(a['T.signal'])).toEqual(xyz([x-.07,y,.15]));
   expect(xyz(a['T.return'])).toEqual(xyz([x+.07,y,.15]));
   if(mode==='do')expect(xyz(a['T.supply'])).toEqual([x,y,.15]);else expect(a['T.supply']).toBeUndefined();
   if(qa)await stage.screenshot({path:`${qa}/winford-${mode}-cold-${width}.png`});
   await bench.locator(`[data-${prefix}-connect]`).click();await expect(bench).toHaveAttribute('data-status','ready');
   await expect.poll(async()=>JSON.parse(await stage.getAttribute('data-wire-endpoints')||'[]').some(l=>l.a==='T.signal'||l.b==='T.signal')).toBe(true);
   if(qa)await stage.screenshot({path:`${qa}/winford-${mode}-wired-${width}.png`});
   const wireBefore=await stage.getAttribute('data-wire-endpoints');
   await focus.focus();await page.keyboard.press('Enter');
   await expect(stage).toHaveAttribute('data-breakout-view','exterior-only');await expect(stage).toHaveAccessibleName(/Winford.*未接线/);
   await expect(stage).toHaveAttribute('data-wires-visible','false');await expect(step).toBeDisabled();
   expect(await stage.getAttribute('data-wire-endpoints')).toBe(wireBefore);
   if(qa)await stage.screenshot({path:`${qa}/winford-${mode}-detail-${width}.png`});
   await all.click();await expect(step).toBeEnabled();await expect(stage).toHaveAttribute('data-breakout-view','exterior-and-schematic');
  }
 }
 await page.goto('./#rtds-presentation-38');
 const network=page.locator('.lightnetwork-stage');await network.scrollIntoViewIfNeeded();await expect(network).toHaveAttribute('data-loaded','true');
 await expect(network).not.toHaveAttribute('data-breakout-view',/.+/);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

import {test,expect} from '@playwright/test';import {mkdir} from 'node:fs/promises';
for(const width of [1200,390])test('Light UDP offline reception '+width,async({page})=>{
 test.setTimeout(90000);await page.setViewportSize({width,height:1000});await page.goto('./#rtds-presentation-39');const b=page.locator('.lightudp-bench'),s=b.locator('.lightudp-stage'),pick=k=>b.locator('[data-lightudp="'+k+'"]');await b.scrollIntoViewIfNeeded();await expect(b).toBeVisible();await expect(s).toHaveAttribute('data-loaded','true');await expect(s).toHaveAttribute('data-photo-status','ready');await expect(s).toHaveAttribute('data-mode','udp');await expect(s).toHaveAttribute('data-asset',/^original-(light-only-schematic|photo-bench-with-schematic-peripherals)$/);await expect.poll(async()=>Number(await s.getAttribute('data-triangles'))).toBeGreaterThan(100);
 await b.locator('[data-lightudp-connect]').focus();await page.keyboard.press('Enter');await expect(b).toHaveAttribute('data-status','ready');await b.locator('[data-lightudp-step]').click();await expect(b).toHaveAttribute('data-count','1');await expect(b.locator('.lightudp-plot polyline')).not.toHaveAttribute('points','');
 for(const [k,v,good]of [['port','wif','eth'],['medium','fiber','copper']]){await pick(k).selectOption(v);await expect(b).toHaveAttribute('data-status','blocked');await expect(s).toHaveAttribute('data-wires','1');await expect(b.locator('[data-lightudp-step]')).toBeDisabled();await pick(k).selectOption(good);}
 await pick('listener').uncheck();await expect(b).toHaveAttribute('data-physical','true');await expect(b.locator('.lightudp-status')).toContainText('应用接收条件未通过');await pick('listener').check();await pick('identitiesDistinct').uncheck();await expect(b).toHaveAttribute('data-status','blocked');await pick('identitiesDistinct').check();await pick('receiverPort').fill('5001');await pick('receiverPort').blur();await expect(b).toHaveAttribute('data-physical','true');await expect(b).toHaveAttribute('data-status','blocked');await pick('receiverPort').fill('5000');await pick('receiverPort').blur();await expect(b).toHaveAttribute('data-status','ready');
 await mkdir('screenshots',{recursive:true});await s.screenshot({path:'screenshots/light39-udp-direct-'+width+'.png'});await pick('topology').selectOption('switch');await expect(s).toHaveAttribute('data-wires','2');await expect(s).toHaveAttribute('data-model-count','4');await s.hover();await page.mouse.wheel(0,-100);await page.waitForTimeout(100);const camera=await s.getAttribute('data-camera-position');for(let i=0;i<8;i++)await b.locator('[data-lightudp-step]').click();await expect(s).toHaveAttribute('data-camera-position',camera);await expect(b).toHaveAttribute('data-count','8');await s.screenshot({path:'screenshots/light39-udp-switch-'+width+'.png'});await b.screenshot({path:'screenshots/light39-udp-full-'+width+'.png'});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await b.locator('[data-lightudp-play]').click();await expect(b).toHaveAttribute('data-playing','true');await page.evaluate(()=>location.hash='#rtds-presentation-37');await expect(b).toBeHidden();await expect(b).toHaveAttribute('data-playing','false');await page.waitForTimeout(100);const frames=await s.getAttribute('data-frames'),count=await b.getAttribute('data-count');await page.waitForTimeout(100);await expect(s).toHaveAttribute('data-frames',frames);await expect(b).toHaveAttribute('data-count',count);await page.goBack();await expect(b).toBeVisible();await b.scrollIntoViewIfNeeded();await page.emulateMedia({reducedMotion:'reduce'});await expect(b.locator('[data-lightudp-play]')).toBeDisabled();await b.locator('[data-lightudp-step]').click();await expect(b).toHaveAttribute('data-count',String(Number(count)+1));
 await s.locator('canvas').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));await expect(s).toHaveAttribute('data-loaded','false');await b.locator('[data-lightudp-retry]').click();await expect(s).toHaveAttribute('data-loaded','true');await expect(s.locator('canvas')).toHaveCount(1);await b.locator('[data-lightudp-reset]').click();await expect(b).toHaveAttribute('data-count','0');
});

for(const width of [1280,390])test('Light UDP uses detached planar terminal symbols '+width,async({page})=>{
 test.setTimeout(60000);
 await page.setViewportSize({width,height:1000});
 await page.goto('./#rtds-presentation-39');
 const bench=page.locator('.lightudp-bench'),stage=bench.locator('.lightudp-stage'),topology=bench.locator('[data-lightudp="topology"]');
 await stage.scrollIntoViewIfNeeded();
 await expect(stage).toHaveAttribute('data-photo-status','ready');
 await expect(stage).toHaveAttribute('data-udp-diagram','receiver',{timeout:2000});
 const anchor=async key=>JSON.parse(await stage.getAttribute('data-anchor-world'))[key]?.map(n=>Math.round(n*1000)/1000);
 expect(await anchor('PC.eth')).toEqual(width===390?[.13,-.37,.055]:[.49,.03,.055]);
 await bench.locator('[data-lightudp-connect]').click();
 await expect(stage).toHaveAttribute('data-wires','1');
 await topology.selectOption('switch');
 await expect(stage).toHaveAttribute('data-udp-diagram','receiver,forwarder');
 await expect(stage).toHaveAttribute('data-wires','2');
 expect(await anchor('SW.a')).toEqual(width===390?[-.07,.025,.06]:[-.07,-.15,.06]);
 expect(await anchor('SW.b')).toEqual(width===390?[.07,.025,.06]:[.07,-.15,.06]);
 await bench.locator('[data-device-focus="dell-front"]').click();
 await expect(stage).toHaveAttribute('data-udp-diagram','');
 await expect(stage).toHaveAttribute('data-wires-visible','false');
 await bench.getByRole('button',{name:'查看全部',exact:true}).click();
 await expect(stage).toHaveAttribute('data-udp-diagram','receiver,forwarder');
 await topology.selectOption('direct');
 await expect(stage).toHaveAttribute('data-udp-diagram','receiver');
 await expect(stage).toHaveAttribute('data-wires','1');
});

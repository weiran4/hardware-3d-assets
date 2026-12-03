import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
for(const width of [1200,390])test(`Integrated analog courses ${width}`,async({page})=>{
 test.setTimeout(60000); // Three route mounts with two live WebGL captures under software rendering.
 await page.setViewportSize({width,height:900});await page.goto('./#rtds-presentation-8');const scope=page.locator('#rtds-gtao-scope');await expect(scope).toBeVisible();await expect(scope.locator('.gs-stage')).toHaveAttribute('data-loaded','true');await expect(scope.locator('.gs-stage')).toHaveAttribute('data-scope-model','rigol-ds1054z');await expect(scope.locator('.gs-stage')).toHaveAttribute('data-coax-ports','4');await scope.locator('[data-wire="normal"]').click();await expect(scope.locator('output')).toContainText('5.00 V');await scope.locator('[data-action="play"]').click();await expect(scope.locator('.gtao-scope')).toHaveAttribute('data-playing','true');await scope.locator('.gs-stage').scrollIntoViewIfNeeded();await mkdir('screenshots',{recursive:true});await scope.screenshot({path:`screenshots/analog-scope-${width}.png`});
 await page.evaluate(()=>location.hash='#rtds-presentation-10');const ai=page.locator('#rtds-analog-input');await expect(ai).toBeVisible();await expect(scope).toBeHidden();await expect(scope.locator('.gtao-scope')).toHaveAttribute('data-playing','false');await expect(ai.locator('.gtai-stage')).toHaveAttribute('data-loaded','true');await ai.locator('[data-example="correct"]').click();await ai.locator('[data-act="power"]').click();await ai.locator('[data-act="play"]').click();await expect(ai).toHaveAttribute('data-playing','true');await ai.locator('.gtai-stage').scrollIntoViewIfNeeded();await ai.screenshot({path:`screenshots/analog-input-${width}.png`});await page.goBack();await expect(scope).toBeVisible();await expect(ai).toBeHidden();await expect(ai).toHaveAttribute('data-playing','false');await page.goForward();await expect(ai).toBeVisible();await page.evaluate(()=>location.hash='#rtds-presentation-20');await expect(ai).toBeHidden();await expect(page.locator('#rtds-hv-panel')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
for(const width of [1200,390])test(`DS1054Z front and rear inspection preserves the connected CH1 at ${width}`,async({page})=>{
 test.setTimeout(60000);
 await page.setViewportSize({width,height:900});
 await page.goto('./#rtds-presentation-8');
 const scope=page.locator('#rtds-gtao-scope'),stage=scope.locator('.gs-stage'),view=scope.locator('[data-action="closeup"]');
 await expect(stage).toHaveAttribute('data-loaded','true');
 await expect(stage).toHaveAttribute('data-coax-ports','4');
 await scope.locator('[data-wire="normal"]').click();
 await expect(scope.locator('output')).toContainText('5.00 V');
 await view.focus();await page.keyboard.press('Enter');
 await expect(stage).toHaveAttribute('data-scope-view','closeup');
 await expect(view).toHaveAttribute('aria-pressed','true');
 await expect(scope.getByRole('link',{name:'实物照片',exact:true})).toHaveAttribute('href','https://eleshop.eu/rigol-ds1054z.html');
 await mkdir('screenshots',{recursive:true});await stage.screenshot({path:`screenshots/ds1054z-closeup-${width}.png`});
 const rear=scope.locator('[data-action="rear"]');
 await rear.click();await expect(stage).toHaveAttribute('data-scope-view','rear');
 await expect(rear).toHaveAttribute('aria-pressed','true');
 await expect(scope.getByRole('link',{name:'背板实物照'})).toHaveAttribute('href',/15354543780/);
 await stage.screenshot({path:`screenshots/ds1054z-rear-${width}.png`});
 await rear.click();await expect(stage).toHaveAttribute('data-scope-view','bench');
 await expect(stage).toHaveAttribute('data-wires','normal');
 await expect(scope.locator('output')).toContainText('5.00 V');
});
test('Analog integrated routes preserve old power and recover WebGL',async({page})=>{await page.goto('./#rtds-gtao-scope');const s=page.locator('#rtds-gtao-scope');await expect(s.locator('.gs-stage')).toHaveAttribute('data-loaded','true');await s.locator('.gs-stage canvas').evaluate(c=>c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext());await expect(s.locator('[data-action="retry"]')).toBeVisible();await s.locator('[data-action="retry"]').click();await expect(s.locator('.gs-stage')).toHaveAttribute('data-loaded','true');await expect(s.locator('canvas')).toHaveCount(1);await page.evaluate(()=>location.hash='#rtds-power');await expect(s).toBeHidden();await expect(page.locator('#rtds-power-lesson')).toBeVisible();});
test('Enter teaching focuses the selected extra course',async({page})=>{for(const [route,heading] of [['rtds-gtao-scope','gtao-scope-heading'],['rtds-analog-input','gtai-lab-heading'],['rtds-io-chain','chain-heading'],['rtds-hv-panel','hv-heading']]){await page.goto('./#'+route);await expect(page.locator('#'+heading)).toBeVisible();await page.locator('#rtds-open-teaching').click();await expect(page.locator('#'+heading)).toBeFocused();}});
for(const width of [1200,390])test(`GTAI page 11 inverse scaling and fixed hardware range ${width}`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('./#rtds-presentation-11');const ai=page.locator('#rtds-analog-input');await expect(ai).toBeVisible();await expect(ai.locator('.gtai-stage')).toHaveAttribute('data-loaded','true');
 await ai.locator('[data-example="scale-double"]').click();await ai.locator('[data-act="power"]').click();await ai.locator('[data-act="step"]').click();await ai.locator('[data-act="step"]').click();await expect(ai.locator('.gtai-value')).toHaveText('5.00 V');await expect(ai.locator('.gtai-engineering')).toHaveText('2.500 教学单位');await expect(ai.locator('[data-param="scale"]')).toBeDisabled();
 await mkdir('screenshots',{recursive:true});await ai.screenshot({path:`screenshots/gtai-scaling-${width}.png`});
 await ai.locator('[data-example="scale-zero"]').click();await expect(ai).toHaveAttribute('data-status','scale');await expect(ai.locator('[data-act="power"]')).toBeDisabled();await expect(ai.locator('.gtai-engineering')).toHaveText('—');
 await ai.locator('[data-example="range"]').click();await ai.locator('[data-param="scale"]').fill('100');await ai.locator('[data-param="scale"]').dispatchEvent('change');await expect(ai).toHaveAttribute('data-status','range');await expect(ai.locator('[data-act="power"]')).toBeDisabled();
 await page.evaluate(()=>location.hash='#rtds-presentation-8');await expect(ai).toBeHidden();await page.goBack();await expect(ai).toBeVisible();await expect(ai).toHaveAttribute('data-playing','false');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

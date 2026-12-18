import {test,expect} from '@playwright/test';

for(const width of [1280,390])test(`P24 shows the actual chassis and source at ${width}px`,async({page},testInfo)=>{
 await page.setViewportSize({width,height:940});
 await page.goto('#rtds-presentation-24');
 const panel=page.locator('#rtds-p24'),scene=page.locator('#rtds-scene');
 await expect(panel).toBeVisible();
 await expect(page.locator('#rtds-analog-lesson')).toBeHidden();
 await expect(scene).toHaveAttribute('data-loaded','true');
 await expect(scene.locator('canvas')).toBeVisible();
 await expect(panel.getByRole('link',{name:'厂商正反面实物图 ↗'})).toHaveAttribute('href',/16079537928727#page=2$/);
 for(const [id,view] of [['front','front'],['rear','rear']]){
  await page.locator('#rtds-'+id).click();
  await expect(page.locator('#rtds-label')).toBeHidden();
  await expect(page.locator('#rtds-inspection-summary')).toBeHidden();
  await scene.screenshot({path:testInfo.outputPath(view+'.png')});
 }
 await panel.getByRole('button',{name:'ETH · UDP'}).click();
 await expect(panel.locator('output')).toHaveAttribute('data-status','mismatch');
 await expect(page.locator('[data-group=udp]')).toHaveAttribute('aria-pressed','true');
 await panel.getByRole('button',{name:'WIF · 工作站'}).focus();
 await page.keyboard.press('Enter');
 await expect(panel.locator('output')).toHaveAttribute('data-status','match');
 await expect(page.locator('[data-group=wif]')).toHaveAttribute('aria-pressed','true');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
 await panel.getByRole('link',{name:'完整接口与接线检查 ↗'}).click();
 await expect(panel).toBeHidden();
 await expect(page.locator('#rtds-chapter-2a')).toBeVisible();
 await page.goBack();
 await expect(panel).toBeVisible();
 await expect(panel.locator('output')).not.toHaveAttribute('data-status',/.+/);
});

test('P24 keeps the photo reference and offline answer when the model fails',async({page})=>{
 await page.route('**/*.glb',r=>r.abort());
 await page.goto('#rtds-presentation-24');
 await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','error');
 const panel=page.locator('#rtds-p24');
 await expect(panel.getByRole('link',{name:'厂商正反面实物图 ↗'})).toBeVisible();
 await expect(page.locator('#rtds-front')).toBeDisabled();
 await panel.getByRole('button',{name:'ETH · UDP'}).click();
 await expect(panel.locator('output')).toHaveAttribute('data-status','mismatch');
 await page.unroute('**/*.glb');
 await page.reload();
 await expect(page.locator('#rtds-scene')).toHaveAttribute('data-loaded','true');
});

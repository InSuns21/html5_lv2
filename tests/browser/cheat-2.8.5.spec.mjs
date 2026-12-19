import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startTimingLab} from '../../content/labs/32/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.8.5.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.5 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.8.5');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.8.5');
 const first=page.locator('[id="CHEAT-2.8.5-h01"]'),last=page.locator('[id="CHEAT-2.8.5-h42"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.8.5-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
 await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last.locator('.cloze-answer')).toBeVisible();
 await first.locator('summary').focus();await page.keyboard.press('Enter');await expect(first.locator('.cloze-answer')).toBeVisible();
 await first.getByRole('button',{name:'要復習',exact:true}).click();await page.getByLabel('要復習のみ').check();await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('show');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(last.locator('.cloze-answer')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('hide');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.getByLabel('要復習のみ').uncheck();await page.getByRole('button',{name:'全解答を隠す'}).click();await expect(last.locator('.cloze-answer')).toBeHidden();
 const theme=page.getByRole('button',{name:/テーマ/});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.reload();await expect(page.getByText('要復習 1 / '+holes.length+' 項目')).toBeVisible();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 await expect(page.locator('a[href="#lab-32"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.8.5');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.8.5 actual navigation, resource and event timestamps',async({page})=>{
 const lab=await startTimingLab({port:0});
 try {
  await page.goto(lab.origin,{waitUntil:'load'});
  await page.waitForFunction(()=>performance.getEntriesByType('navigation')[0]?.loadEventEnd>0);
  const result=await page.evaluate(()=>{
   const n=performance.getEntriesByType('navigation')[0];
   const t=performance.timing;
   return {type:n.entryType,start:n.startTime,duration:n.duration,load:n.loadEventEnd,legacy:t? t.loadEventEnd>=t.navigationStart:null};
  });
  expect(result.type).toBe('navigation');expect(result.start).toBe(0);
  expect(result.duration).toBe(result.load-result.start);
  if(result.legacy!==null)expect(result.legacy).toBe(true);
  await page.evaluate(()=>document.querySelector('#measure').addEventListener('click',e=>{window.cheatStamp={stamp:e.timeStamp,now:performance.now()};},{once:true}));
  await page.locator('#measure').click();
  const stamp=await page.evaluate(()=>window.cheatStamp);
  expect(stamp.stamp).toBeGreaterThanOrEqual(0);expect(stamp.now).toBeGreaterThanOrEqual(stamp.stamp);
  await page.locator('#load-image').click();await expect(page.locator('#image-state')).toHaveText('計測完了');
  expect(await page.evaluate(()=>performance.getEntriesByType('resource').some(e=>e.initiatorType==='img'&&e.duration>=0))).toBe(true);
 }finally{await page.goto('about:blank');await lab.close();}
});

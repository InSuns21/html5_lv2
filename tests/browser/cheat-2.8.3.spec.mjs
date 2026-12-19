import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.8.3.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.3 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.8.3');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.8.3');
 const first=page.locator('[id="CHEAT-2.8.3-h01"]'),last=page.locator('[id="CHEAT-2.8.3-h47"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.8.3-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-33"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.8.3');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

import {startOfflineLab} from '../../content/labs/33/server.mjs';
test('CHEAT-2.8.3 real navigator state and network responses',async({page,context})=>{
 const lab=await startOfflineLab({port:0});
 const answer=n=>holes.find(h=>h.id==='CHEAT-2.8.3-h'+String(n).padStart(2,'0')).answer;
 try{
  await page.goto(lab.origin);
  const probe=path=>page.evaluate(async path=>{try{const r=await fetch(path,{cache:'no-store'});return [String(navigator.onLine),String(r.status),String(r.ok)];}catch(e){return [String(navigator.onLine),e.name];}},path);
  expect(await page.evaluate(()=>typeof navigator.onLine)).toBe(answer(39));
  expect(await probe('/probe-ok')).toEqual(['true','200',answer(45)]);
  expect(await probe('/probe-unavailable')).toEqual(['true','503',answer(46)]);
  await page.evaluate(()=>{window.networkEvents=[];for(const name of ['online','offline'])window.addEventListener(name,()=>window.networkEvents.push(name));});
  await context.setOffline(true);await expect.poll(()=>page.evaluate(()=>String(navigator.onLine))).toBe(answer(40));
  await expect.poll(()=>page.evaluate(()=>window.networkEvents)).toEqual([answer(42)]);
  expect(await probe('/probe-ok')).toEqual([answer(40),answer(47)]);
  await context.setOffline(false);await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(true);
  await expect.poll(()=>page.evaluate(()=>window.networkEvents)).toEqual([answer(42),answer(43)]);
  expect(await page.evaluate(()=>typeof window.applicationCache)).toBe('undefined');
 }finally{await context.setOffline(false);await page.goto('about:blank');await lab.close();}
});

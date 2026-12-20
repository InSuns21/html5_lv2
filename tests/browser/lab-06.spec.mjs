import {test,expect} from '@playwright/test';
import {doc,examples} from '../fixtures/lab-06.mjs';
const publicRoot='http://127.0.0.1:4174/html5_lv2/';
test('LAB-06 isolated classic Worker logs, edits, reset and read-only publication',async({page})=>{
 const catalog=await (await page.request.get('./data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/LAB-06.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
  await page.route('**/data/lab-sources/LAB-06.json',r=>r.fulfill({json:{id:doc.id,examples:Object.fromEntries(examples.map(({example,source})=>[example.id,{js:source}]))}}));
 }
 await page.goto('./#lab-06');
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-06');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
  await expect(editor).toHaveValue(source);await expect(editor).toBeEditable();await expect(log).toBeEmpty();
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(log).toContainText(example.expected.logLines.at(-1));
  expect((await log.textContent()).trim().split('\n')).toEqual(example.expected.logLines);
  await section.getByRole('button',{name:'停止',exact:true}).click();
  await expect(section.locator('iframe')).toHaveCount(0);
  await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(log).toBeEmpty();await expect(editor).toHaveValue(source);
 }
 const closure=examples.find(x=>x.example.id==='LAB-06-closures');
 const section=page.locator('#'+closure.example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
 await editor.fill(closure.source.replace('for (var i','for (let i'));
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(log).toContainText(closure.example.expected.alternatives.letLoop.at(-1));
 expect((await log.textContent()).trim().split('\n')).toEqual(closure.example.expected.alternatives.letLoop);
 await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(editor).toHaveValue(closure.source);
 const legacy=examples.find(x=>x.example.id==='LAB-06-legacy');
 const old=page.locator('#'+legacy.example.id);
 await old.getByRole('textbox').fill('"use strict"; '+legacy.source);
 await old.getByRole('button',{name:'実行',exact:true}).click();
 await expect(old.getByRole('log')).toContainText('SyntaxError');
 await old.getByRole('button',{name:'初期化',exact:true}).click();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 if(entry.ready){
  await page.goto(publicRoot+'#lab-06');
  for(const {example,source} of examples){const s=page.locator('#'+example.id);await expect(s.locator('pre code')).toBeVisible();expect(await s.locator('pre code').textContent()).toBe(source);}
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await page.goto('./#day-06/DAY-06-s11');
  await page.getByRole('link',{name:/関連実験：関数・スコープ・クロージャ/}).click();
  await expect(page.getByRole('heading',{level:1})).toContainText('LAB-06');
 }
});

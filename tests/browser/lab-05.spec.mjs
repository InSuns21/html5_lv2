import {test,expect} from '@playwright/test';
import {doc,examples} from '../fixtures/lab-05.mjs';
const publicRoot='http://127.0.0.1:4174/html5_lv2/';
test('LAB-05 worker logs, editing, reset and actual local navigation',async({page})=>{
 const catalog=await (await page.request.get('./data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/LAB-05.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
  await page.route('**/data/lab-sources/LAB-05.json',r=>r.fulfill({json:{id:doc.id,examples:Object.fromEntries(examples.map(({example,source})=>[example.id,{js:source}]))}}));
 }
 await page.goto('./#lab-05');
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-05');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
  await expect(editor).toHaveValue(source);await expect(editor).toBeEditable();await expect(log).toBeEmpty();
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(log).toContainText(example.expected.logLines.at(-1));
  expect((await log.textContent()).trim().split('\n')).toEqual(example.expected.logLines);
  await section.getByRole('button',{name:'停止',exact:true}).click();
  await expect(section.locator('iframe')).toHaveCount(0);
  await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(log).toBeEmpty();
 }
 const {source}=examples.find(e=>e.example.id==='LAB-05-regexp');
 const section=page.locator('#LAB-05-regexp'),editor=section.getByRole('textbox');
 await editor.fill(source.replace('const re = /a/g;','const re = /a/;'));
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.getByRole('log')).toContainText('log: "second" true 0');
 await expect(section.getByRole('log')).toContainText('log: "third" true 0');
 await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(editor).toHaveValue(source);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 if(entry.ready){
  await page.goto(publicRoot+'#lab-05');
  for(const {example,source} of examples){const s=page.locator('#'+example.id);await expect(s.locator('pre code')).toBeVisible();expect(await s.locator('pre code').textContent()).toBe(source);}
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await page.goto('./#day-05/DAY-05-s14');
  await page.getByRole('link',{name:/関連実験：組み込みオブジェクト・関数/}).click();
  await expect(page.getByRole('heading',{level:1})).toContainText('LAB-05');
 }
});

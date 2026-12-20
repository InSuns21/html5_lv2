import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-09.mjs';
const publicRoot='http://127.0.0.1:4174/html5_lv2/';
test('LAB-09 real local worker sources and complete logs',async({page})=>{
 await page.goto('./#lab-09');
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-09');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
  await expect(editor).toHaveValue(source);await expect(editor).toBeEditable();
  await expect(log).toBeEmpty();
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(log).toContainText(example.expected.logLines.at(-1));
  expect((await log.textContent()).trim().split('\n')).toEqual(example.expected.logLines);
  await section.getByRole('button',{name:'停止',exact:true}).click();
  await expect(section.locator('iframe')).toHaveCount(0);
  await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(log).toBeEmpty();
 }
 const first=page.locator('#LAB-09-resolve'),editor=first.getByRole('textbox');
 const original=examples.find(e=>e.example.id==='LAB-09-resolve').source;
 await editor.fill(original.replace('finish(5)','finish(9)'));
 await first.getByRole('button',{name:'実行',exact:true}).click();
 await expect(first.getByRole('log')).toContainText('log: "outer" 9');
 await first.getByRole('button',{name:'初期化',exact:true}).click();
 await expect(editor).toHaveValue(original);
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
});
test('LAB-09 public content is the same source, not an execution interface',async({page})=>{
 await page.goto(publicRoot+'#lab-09');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id);
  await expect(section.locator('pre code')).toBeVisible();expect(await section.locator('pre code').textContent()).toBe(source);
 }
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await page.goto('./#day-09/DAY-09-s2');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-09');
});

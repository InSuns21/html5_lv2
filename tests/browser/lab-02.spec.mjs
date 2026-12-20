import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-02.mjs';
const publicRoot='http://127.0.0.1:4174/html5_lv2/';
test('LAB-02 real worker code, full logs and edited reference experiment',async({page})=>{
 await page.goto('./#lab-02');await expect(page.getByRole('heading',{level:1})).toContainText('LAB-02');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
  await expect(editor).toHaveValue(source);await expect(editor).toBeEditable();await expect(log).toBeEmpty();
  await section.getByRole('button',{name:'実行',exact:true}).click();await expect(log).toContainText(example.expected.logLines.at(-1));
  expect((await log.textContent()).trim().split('\n')).toEqual(example.expected.logLines);
  await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(log).toBeEmpty();await expect(editor).toHaveValue(source);
 }
 const {example,source}=examples.find(e=>e.example.id==='LAB-02-references');
 const section=page.locator('#'+example.id),editor=section.getByRole('textbox'),log=section.getByRole('log');
 await editor.fill(source.replace('let right=left;','let right={count:left.count};'));
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(log).toContainText(example.expected.alternatives.separate.at(-1));
 expect((await log.textContent()).trim().split('\n')).toEqual(example.expected.alternatives.separate);
 await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(editor).toHaveValue(source);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-02 public read-only and lesson link',async({page})=>{
 await page.goto(publicRoot+'#lab-02');
 for(const {example,source} of examples)await expect(page.locator('#'+example.id+' pre code')).toHaveText(source);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await page.goto('./#day-02/DAY-02-s1');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-02');
});

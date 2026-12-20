import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-12.mjs';
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-12-'+name), section=page.locator('#'+example.id);
 const editor=section.getByRole('textbox'),log=section.getByRole('log');
 await expect(editor).not.toBeEditable();
 await expect(editor).toHaveValue(source.html);
 await section.getByRole('button',{name:'JavaScript',exact:true}).click();
 await expect(editor).toHaveValue(source.js);
 await expect(log).toBeEmpty();
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 return {section,log,frame:section.frameLocator('iframe'),example};
}
async function verify(log,lines){
 await expect.poll(async()=> (await log.textContent()).trim().split('\n')).toEqual(lines);
}
async function reset(section,log){
 await section.getByRole('button',{name:'初期化',exact:true}).click();
 await expect(section.locator('iframe')).toHaveCount(0);
 await expect(log).toBeEmpty();
}
test('LAB-12 real selector scope and missing results',async({page})=>{
 await page.goto('./#lab-12');
 const {section,log,frame,example}=await launch(page,'selectors');
 const inspect=frame.getByRole('button',{name:'検索する'});
 const select=frame.getByLabel('検索方法');
 await inspect.click();
 const lines=[...example.expected.logLines];
 await verify(log,lines);
 for(const key of ['local','direct','missing']){
  await select.selectOption(key);await inspect.click();
  lines.push(...example.expected.alternatives[key]);await verify(log,lines);
 }
 await reset(section,log);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.frameLocator('iframe').getByLabel('検索方法')).toHaveValue('all');
 await section.getByRole('button',{name:'プレビューを閉じる',exact:true}).click();
 await expect(section.locator('iframe')).toHaveCount(0);
});
test('LAB-12 actual static and live collections',async({page})=>{
 await page.goto('./#lab-12');
 const {section,log,frame,example}=await launch(page,'collections');
 await frame.getByRole('button',{name:'件数を確認'}).click();
 const lines=[...example.expected.logLines];await verify(log,lines);
 await frame.getByRole('button',{name:'Cを追加'}).click();
 await expect(frame.locator('#list li')).toHaveText(['A','B','C']);
 lines.push(...example.expected.alternatives.added);await verify(log,lines);
 await frame.getByRole('button',{name:'Aの条件を変更'}).click();
 await expect(frame.locator('#list .pick')).toHaveText(['B','C']);
 lines.push(...example.expected.alternatives.changed);await verify(log,lines);
 await frame.getByRole('button',{name:'Aを削除'}).click();
 await expect(frame.locator('#list li')).toHaveText(['B','C']);
 lines.push(...example.expected.alternatives.removed);await verify(log,lines);
 await reset(section,log);
});
test('LAB-12 actual form constraints and simulated cancellation',async({page})=>{
 await page.goto('./#lab-12');
 const {section,log,frame,example}=await launch(page,'form');
 const city=frame.getByLabel('地名（必須）'),count=frame.getByLabel('件数（1〜5）'),button=frame.getByRole('button',{name:'検証して送信を模擬'});
 await button.click();await verify(log,example.expected.logLines);
 await city.fill('北');await count.fill('3');await button.click();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.valid]);
 await expect(city).toHaveValue('北');await expect(count).toHaveValue('3');
 await frame.getByRole('button',{name:'入力を初期値へ戻す'}).click();
 await expect(city).toHaveValue('');await expect(count).toHaveValue('8');
 await reset(section,log);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-12 public fixed sources are inert and linked from DAY-12',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-12');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id);
  await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);
 }
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-12/DAY-12-s3');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-12');
});

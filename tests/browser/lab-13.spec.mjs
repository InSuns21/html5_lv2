import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-13.mjs';
const byName=name=>examples.find(e=>e.example.id==='LAB-13-'+name);
async function launch(page,name){
 const {example,source}=byName(name),section=page.locator('#'+example.id);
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
 await expect(log).toContainText(lines.at(-1));
 await expect.poll(async()=> (await log.textContent()).trim().split('\n')).toEqual(lines);
}
async function reset(section,log){
 await section.getByRole('button',{name:'初期化',exact:true}).click();
 await expect(section.locator('iframe')).toHaveCount(0);
 await expect(log).toBeEmpty();
}
test('LAB-13 actual iframe propagation modes',async({page})=>{
 await page.goto('/#lab-13');
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-13');
 const {section,log,frame,example}=await launch(page,'propagation');
 const button=frame.getByRole('button',{name:'子ボタンをクリック'});
 const select=frame.getByLabel('停止方法');
 await button.click();
 const lines=[...example.expected.logLines];
 await verify(log,lines);
 await select.selectOption('propagation');await button.click();
 lines.push(...example.expected.alternatives.stopPropagation);await verify(log,lines);
 await select.selectOption('immediate');await button.click();
 lines.push(...example.expected.alternatives.stopImmediatePropagation);await verify(log,lines);
 await reset(section,log);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.frameLocator('iframe').getByLabel('停止方法')).toHaveValue('none');
 await section.getByRole('button',{name:'プレビューを閉じる',exact:true}).click();
 await expect(section.locator('iframe')).toHaveCount(0);
});
test('LAB-13 cancellation, registration and real checkbox default action',async({page})=>{
 await page.goto('/#lab-13');
 {
 const {section,log,frame,example}=await launch(page,'cancel');
 const fire=frame.getByRole('button',{name:'独自イベントを発行'});
 await fire.click();await verify(log,example.expected.logLines);
 await frame.getByLabel('preventDefaultする').uncheck();await fire.click();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.notCancelled]);
 await reset(section,log);
 }
 {
 const {section,log,frame,example}=await launch(page,'registration');
 const fire=frame.getByRole('button',{name:'通知する'});
 await fire.click();await fire.click();
 await verify(log,example.expected.logLines.slice(0,3));
 await frame.getByRole('button',{name:'別の関数で解除'}).click();await fire.click();
 await verify(log,example.expected.logLines.slice(0,5));
 await frame.getByRole('button',{name:'同じ関数で解除'}).click();await fire.click();
 await verify(log,example.expected.logLines.slice(0,6));
 await frame.getByRole('button',{name:'再登録'}).click();await fire.click();
 await verify(log,example.expected.logLines);await reset(section,log);
 }
 {
 const {section,log,frame,example}=await launch(page,'checkbox');
 const target=frame.getByLabel('チェック対象'),inspect=frame.getByRole('button',{name:'状態確認'});
 await target.click();await inspect.click();
 await expect(target).not.toBeChecked();await verify(log,example.expected.logLines);
 await frame.getByLabel('クリックを取り消す').uncheck();
 await target.click();await inspect.click();
 await expect(target).toBeChecked();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.notCancelled]);
 await reset(section,log);
 }
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-13 public fixed sources are inert and linked from DAY-13',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-13');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id);
  const snippets=await section.locator('pre code').allTextContents();
  expect(snippets).toEqual([source.html,source.js]);
 }
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('/#day-13/DAY-13-s3');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-13');
});

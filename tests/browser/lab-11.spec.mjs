import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-11.mjs';
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-11-'+name), section=page.locator('#'+example.id);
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
test('LAB-11 real DOM tree and live collections',async({page})=>{
 await page.goto('./#lab-11');
 const {section,log,frame,example}=await launch(page,'tree');
 const inspect=frame.getByRole('button',{name:'構造を確認'});
 await inspect.click();await verify(log,example.expected.logLines);
 await frame.getByRole('button',{name:'spanを削除'}).click();
 await expect(frame.locator('#panel span')).toHaveCount(0);
 await inspect.click();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.removed]);
 await reset(section,log);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.frameLocator('iframe').locator('#panel span')).toHaveCount(1);
 await section.getByRole('button',{name:'プレビューを閉じる',exact:true}).click();
 await expect(section.locator('iframe')).toHaveCount(0);
});
test('LAB-11 real insertion, attribute, move and removal',async({page})=>{
 await page.goto('./#lab-11');
 const {section,log,frame,example}=await launch(page,'mutation');
 await frame.getByRole('button',{name:'Bを挿入'}).click();
 await verify(log,example.expected.logLines);
 await expect(frame.locator('#list li')).toHaveText(['A','B','C']);
 await expect(frame.locator('#list li').nth(1)).toHaveAttribute('data-code','2');
 await frame.getByRole('button',{name:'Bを末尾へ移動'}).click();
 await expect(frame.locator('#list li')).toHaveText(['A','C','B']);
 const lines=[...example.expected.logLines,...example.expected.alternatives.moved];
 await verify(log,lines);
 await frame.getByRole('button',{name:'Bを削除'}).click();
 await expect(frame.locator('#list li')).toHaveText(['A','C']);
 await verify(log,[...lines,...example.expected.alternatives.removed]);
 await reset(section,log);
});
test('LAB-11 real text, markup and visibility',async({page})=>{
 await page.goto('./#lab-11');
 const {section,log,frame,example}=await launch(page,'content');
 await frame.getByRole('button',{name:'文字列として設定'}).click();
 await expect(frame.locator('#box')).toHaveText('<b>北</b>');
 await expect(frame.locator('#box b')).toHaveCount(0);
 await verify(log,example.expected.logLines);
 await frame.getByRole('button',{name:'HTMLとして設定'}).click();
 await expect(frame.locator('#box b')).toHaveText('北');
 const lines=[...example.expected.logLines,...example.expected.alternatives.markup];
 await verify(log,lines);
 await frame.getByRole('button',{name:'非表示を切り替え'}).click();
 await expect(frame.locator('#box')).toBeHidden();
 await expect(frame.locator('#box b')).toHaveCount(1);
 await verify(log,[...lines,...example.expected.alternatives.hidden]);
 await reset(section,log);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-11 public fixed sources are inert and linked from DAY-11',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-11');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id);
  await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);
 }
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-11/DAY-11-s3');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-11');
});

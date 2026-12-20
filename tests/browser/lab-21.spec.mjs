import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-21.mjs';
async function verify(log,lines){await expect.poll(async()=> (await log.textContent()).trim().split('\n')).toEqual(lines);}
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-21-'+name),section=page.locator('#'+example.id);
 const editor=section.getByRole('textbox'),log=section.getByRole('log');
 await expect(editor).not.toBeEditable();await expect(editor).toHaveValue(source.html);
 await section.getByRole('button',{name:'JavaScript',exact:true}).click();await expect(editor).toHaveValue(source.js);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=section.frameLocator('iframe');await verify(log,example.expected.logLines);
 return {section,log,frame,example};
}
async function reset(section,log){await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(section.locator('iframe')).toHaveCount(0);await expect(log).toBeEmpty();}
test('LAB-21 SVG DOM and user/CSS coordinates',async({page})=>{
 await page.goto('./#lab-21');await expect(page.getByRole('heading',{level:1})).toContainText('LAB-21');
 const {section,log,frame,example}=await launch(page,'svg');
 const rect=frame.locator('#shape');
 await expect(rect).toHaveAttribute('x','10');await expect(frame.locator('circle')).toHaveCount(1);
 const dimensions=()=>rect.evaluate(r=>[r.getBBox().width,r.getBoundingClientRect().width]);
 expect(await dimensions()).toEqual([20,40]);
 await frame.getByLabel('矩形のx座標').selectOption('40');await frame.getByRole('button',{name:'更新'}).click();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.move]);await expect(rect).toHaveAttribute('x','40');
 await frame.getByLabel('表示倍率').selectOption('1');await frame.getByRole('button',{name:'更新'}).click();
 await verify(log,[...example.expected.logLines,...example.expected.alternatives.move,...example.expected.alternatives.oneToOne]);expect(await dimensions()).toEqual([20,20]);
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,example.expected.logLines);await expect(rect).toHaveAttribute('x','10');
 await reset(section,log);
});
test('LAB-21 elapsed time and frame cancellation with changed inputs',async({page})=>{
 await page.goto('./#lab-21');
 {const {section,log,frame,example}=await launch(page,'time');
  await expect(frame.locator('#ball')).toHaveAttribute('cx','30');await expect(frame.getByRole('status')).toHaveText('完了');
  await frame.getByLabel('移動距離').selectOption('40');await frame.getByRole('button',{name:'移動開始'}).click();
  await verify(log,[...example.expected.logLines,...example.expected.alternatives.longer]);await expect(frame.locator('#ball')).toHaveAttribute('cx','50');
  await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,example.expected.logLines);await reset(section,log);}
 {const {section,log,frame,example}=await launch(page,'cancel');
  await expect(frame.getByRole('status')).toHaveText('1');
  await frame.getByLabel('次回の予約を取り消す').uncheck();await frame.getByRole('button',{name:'実行する'}).click();
  await verify(log,[...example.expected.logLines,...example.expected.alternatives.notCancelled]);await expect(frame.getByRole('status')).toHaveText('2');await reset(section,log);}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-21 public sources remain inert and linked from DAY-21',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-21');
 for(const {example,source} of examples){const section=page.locator('#'+example.id);await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);}
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-21/DAY-21-s2');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-21');
});

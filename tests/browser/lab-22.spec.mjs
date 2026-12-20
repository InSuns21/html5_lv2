import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-22.mjs';
async function verify(log,lines){await expect.poll(async()=> (await log.textContent()).trim().split('\n'),{timeout:10000}).toEqual(lines);}
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-22-'+name),section=page.locator('#'+example.id);
 const editor=section.getByRole('textbox'),log=section.getByRole('log');
 await expect(editor).not.toBeEditable();await expect(editor).toHaveValue(source.html);
 await section.getByRole('button',{name:'JavaScript',exact:true}).click();await expect(editor).toHaveValue(source.js);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=section.frameLocator('iframe');await verify(log,example.expected.logLines);
 return {section,log,frame,example};
}
async function reset(section,log){await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(section.locator('iframe')).toHaveCount(0);await expect(log).toBeEmpty();}
test('LAB-22 actual audio playback, pause, reload and error recovery',async({page})=>{
 await page.goto('./#lab-22');await expect(page.getByRole('heading',{level:1})).toContainText('LAB-22');
 {const {section,log,frame,example}=await launch(page,'playback');const e=example.expected;
  await frame.getByRole('button',{name:'再生して一時停止'}).click();
  await verify(log,[...e.logLines,...e.alternatives.pause]);await expect(frame.getByRole('status')).toHaveText('一時停止');
  expect(await frame.locator('audio').evaluate(a=>a.paused&&a.currentTime>0&&a.played.length>0)).toBe(true);
  await frame.getByRole('button',{name:'再読込'}).click();
  await verify(log,[...e.logLines,...e.alternatives.pause,...e.alternatives.reload]);
  expect(await frame.locator('audio').evaluate(a=>[a.paused,a.currentTime,a.played.length])).toEqual([true,0,0]);
  await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,e.logLines);await reset(section,log);}
 {const {section,log,frame,example}=await launch(page,'error');const e=example.expected;
  await frame.getByLabel('リソース').selectOption('valid');await frame.getByRole('button',{name:'読込',exact:true}).click();
  await verify(log,[...e.logLines,...e.alternatives.valid]);expect(await frame.locator('audio').evaluate(a=>a.error===null)).toBe(true);
  await frame.getByLabel('リソース').selectOption('invalid');await frame.getByRole('button',{name:'読込',exact:true}).click();
  await verify(log,[...e.logLines,...e.alternatives.valid,...e.alternatives.invalid]);await reset(section,log);}
});
test('LAB-22 actual video frames and independent canvas snapshot',async({page})=>{
 await page.goto('./#lab-22');const {section,log,frame,example}=await launch(page,'video'),e=example.expected;
 const pixel=()=>frame.locator('#dest').evaluate(c=>Array.from(c.getContext('2d').getImageData(16,16,1,1).data));
 expect((await pixel())[3]).toBe(0);
 await frame.getByRole('button',{name:'映像を開始'}).click();await verify(log,[...e.logLines,...e.alternatives.start]);
 await frame.getByRole('button',{name:'現在フレームを描画'}).click();await verify(log,[...e.logLines,...e.alternatives.start,...e.alternatives.red]);const red=await pixel();expect(red[0]).toBeGreaterThan(200);
 await frame.getByLabel('映像の色').selectOption('blue');await frame.getByRole('button',{name:'色を変更'}).click();
 await verify(log,[...e.logLines,...e.alternatives.start,...e.alternatives.red,...e.alternatives.blue]);expect(await pixel()).toEqual(red);
 await frame.getByRole('button',{name:'現在フレームを描画'}).click();await verify(log,[...e.logLines,...e.alternatives.start,...e.alternatives.red,...e.alternatives.blue,...e.alternatives.snapshot]);expect((await pixel())[2]).toBeGreaterThan(200);
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,e.logLines);await reset(section,log);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-22 public sources remain inert and linked from DAY-22',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-22');
 for(const {example,source} of examples){const section=page.locator('#'+example.id);await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);}
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-22/DAY-22-s1');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-22');
});

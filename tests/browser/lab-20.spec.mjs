import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-20.mjs';
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-20-'+name),section=page.locator('#'+example.id);
 const editor=section.getByRole('textbox'),log=section.getByRole('log');
 await expect(editor).not.toBeEditable();await expect(editor).toHaveValue(source.html);
 await section.getByRole('button',{name:'JavaScript',exact:true}).click();await expect(editor).toHaveValue(source.js);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=section.frameLocator('iframe'),canvas=frame.locator('canvas');await expect(canvas).toBeVisible();
 await verify(log,example.expected.logLines);return {section,log,frame,canvas,example};
}
async function verify(log,lines){await expect.poll(async()=> (await log.textContent()).trim().split('\n')).toEqual(lines);}
async function pixels(canvas,points){return canvas.evaluate((c,points)=>points.map(([x,y])=>Array.from(c.getContext('2d').getImageData(x,y,1,1).data)),points);}
async function reset(section,log){await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(section.locator('iframe')).toHaveCount(0);await expect(log).toBeEmpty();}
const red=[255,0,0,255],blue=[0,0,255,255],green=[0,128,0,255],zero=[0,0,0,0];
test('LAB-20 state and transform order, reset',async({page})=>{
 await page.goto('./#lab-20');await expect(page.getByRole('heading',{level:1})).toContainText('LAB-20');
 {const {section,log,frame,canvas,example}=await launch(page,'state');const pts=[[30,30],[80,30],[150,30]];
  expect(await pixels(canvas,pts)).toEqual([blue,zero,red]);
  await frame.getByLabel('restoreする').uncheck();await frame.getByRole('button',{name:'描き直す'}).click();
  await verify(log,[...example.expected.logLines,...example.expected.alternatives.withoutRestore]);expect(await pixels(canvas,pts)).toEqual([blue,zero,zero]);
  await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,example.expected.logLines);expect(await pixels(canvas,pts)).toEqual([blue,zero,red]);await reset(section,log);}
 {const {section,log,frame,canvas,example}=await launch(page,'transform');const pts=[[65,35],[105,45]];expect(await pixels(canvas,pts)).toEqual([red,zero]);
  await frame.getByLabel('変換順').selectOption('st');await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.reverse]);expect(await pixels(canvas,pts)).toEqual([zero,red]);await reset(section,log);}
});
test('LAB-20 composition and image data, responsive layout',async({page})=>{
 await page.goto('./#lab-20');
 {const {section,log,frame,canvas,example}=await launch(page,'composite');const pts=[[25,30],[70,30],[110,30]];expect(await pixels(canvas,pts)).toEqual([red,blue,blue]);
  await frame.getByLabel('合成方法').selectOption('destination-over');await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.behind]);expect(await pixels(canvas,pts)).toEqual([red,red,blue]);
  await frame.getByLabel('合成方法').selectOption('destination-out');await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.behind,...example.expected.alternatives.erase]);expect(await pixels(canvas,pts)).toEqual([red,zero,zero]);await reset(section,log);}
 {const {section,log,frame,canvas,example}=await launch(page,'pixels');const pts=[[30,30],[110,30],[150,30]];expect(await pixels(canvas,pts)).toEqual([red,green,zero]);
  await frame.getByLabel('元画像から切り出す色').selectOption('2');await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.blue]);expect(await pixels(canvas,pts)).toEqual([blue,green,zero]);await reset(section,log);}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-20 public sources are inert and linked from DAY-20',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-20');
 for(const {example,source} of examples){const section=page.locator('#'+example.id);await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);}
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-20/DAY-20-s2');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-20');
});

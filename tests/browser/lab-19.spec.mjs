import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-19.mjs';
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-19-'+name),section=page.locator('#'+example.id);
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
test('LAB-19 rectangles, direct pixels and path survive clear independently',async({page})=>{
 await page.goto('./#lab-19');await expect(page.getByRole('heading',{level:1})).toContainText('LAB-19');
 const {section,log,frame,canvas,example}=await launch(page,'rectangles');
 const pts=[[25,25],[95,25],[150,25],[170,25]],zero=[0,0,0,0],red=[255,0,0,255],blue=[0,0,255,255],green=[0,128,0,255];
 expect(await pixels(canvas,pts)).toEqual([red,blue,green,zero]);
 let lines=[...example.expected.logLines];
 await frame.getByRole('button',{name:'画素を消す'}).click();lines.push(...example.expected.alternatives.clear);await verify(log,lines);expect(await pixels(canvas,pts)).toEqual([zero,zero,zero,zero]);
 await frame.getByRole('button',{name:'パスを塗る'}).click();lines.push(...example.expected.alternatives.fillAfterClear);await verify(log,lines);expect(await pixels(canvas,pts)).toEqual([red,zero,zero,zero]);
 await frame.getByRole('button',{name:'パスを空にする'}).click();lines.push(...example.expected.alternatives.beginAfterFill);await verify(log,lines);expect(await pixels(canvas,pts)).toEqual([red,zero,zero,zero]);
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,example.expected.logLines);expect(await pixels(canvas,pts)).toEqual([red,blue,green,zero]);await reset(section,log);
});
test('LAB-19 clockwise and counterclockwise sectors, text and responsive layout',async({page})=>{
 await page.goto('./#lab-19');
 {const {section,log,frame,canvas,example}=await launch(page,'curves');const pts=[[55,55],[55,35],[110,30]],blue=[0,0,255,255],zero=[0,0,0,0],black=[0,0,0,255];expect(await pixels(canvas,pts)).toEqual([blue,zero,black]);
 await frame.getByLabel('反時計回り').check();await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.counterclockwise]);expect(await pixels(canvas,pts)).toEqual([zero,blue,black]);await reset(section,log);}
 {const {section,log,frame,canvas,example}=await launch(page,'text');const width=frame.locator('#width');const before=Number(await width.textContent());expect(before).toBeGreaterThan(0);
 const hasInk=()=>canvas.evaluate(c=>{const ctx=c.getContext('2d');return [[0,0,220,50],[0,50,220,60]].map(args=>ctx.getImageData(...args).data.some((v,i)=>i%4===3&&v>0));});expect(await hasInk()).toEqual([true,true]);
 await frame.getByLabel('文字サイズ').selectOption('32');await frame.getByRole('button',{name:'描き直す'}).click();await verify(log,[...example.expected.logLines,...example.expected.alternatives.larger]);expect(Number(await width.textContent())).toBeGreaterThan(before);expect(await hasInk()).toEqual([true,true]);await reset(section,log);}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-19 public sources are inert and linked from DAY-19',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-19');
 for(const {example,source} of examples){const section=page.locator('#'+example.id);await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);}
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-19/DAY-19-s2');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-19');
});

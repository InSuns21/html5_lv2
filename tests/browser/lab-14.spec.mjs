import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-14.mjs';
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-14-'+name), section=page.locator('#'+example.id);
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
test('LAB-14 real keyboard and committed text, programmatic assignment',async({page})=>{
 await page.goto('./#lab-14');
 const {section,log,frame,example}=await launch(page,'keyboard');
 const input=frame.getByLabel('文字入力');
 await input.click();await input.pressSequentially('a');await frame.getByRole('button',{name:'入力を確定'}).click();
 const lines=[...example.expected.logLines];await verify(log,lines);
 await frame.getByRole('button',{name:'値を代入'}).click();await expect(input).toHaveValue('B');
 lines.push(...example.expected.alternatives.assigned);await verify(log,lines);
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await expect(section.frameLocator('iframe').getByLabel('文字入力')).toHaveValue('');
});
test('LAB-14 mouse and synthetic wheel',async({page})=>{
 await page.goto('./#lab-14');
 const {section,log,frame,example}=await launch(page,'mouse');
 await frame.getByRole('button',{name:'クリック対象'}).click();
 const lines=[...example.expected.logLines];await verify(log,lines);
 await frame.getByRole('button',{name:'合成wheelを送る'}).click();lines.push(...example.expected.alternatives.wheel);await verify(log,lines);await reset(section,log);
});
test('LAB-14 real drag and explicit synthetic drag',async({page})=>{
 await page.goto('./#lab-14');
 const {section,log,frame,example}=await launch(page,'drag');
 await frame.locator('#src').dragTo(frame.locator('#dst'));
 const lines=[...example.expected.logLines];await verify(log,lines);await expect(frame.locator('#dst')).toHaveText('A');
 await frame.getByRole('button',{name:'合成ドラッグを実行'}).click();lines.push(...example.expected.alternatives.simulated);await verify(log,lines);await reset(section,log);
});
test('LAB-14 synthetic touch and custom events',async({page})=>{
 await page.goto('./#lab-14');
 const {section,log,frame,example}=await launch(page,'touch');
 await frame.getByRole('button',{name:'合成touchstart・touchend'}).click();
 const lines=[...example.expected.logLines];await verify(log,lines);
 await frame.getByRole('button',{name:'独自イベントを送る'}).click();lines.push(...example.expected.alternatives.custom);await verify(log,lines);await reset(section,log);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-14 public fixed sources are inert and linked from DAY-14',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-14');
 for(const {example,source} of examples){
  const section=page.locator('#'+example.id);
  await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);
 }
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-14/DAY-14-s3');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-14');
});

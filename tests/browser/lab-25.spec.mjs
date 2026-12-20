import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/lab-25.mjs';
async function verify(log,lines){await expect.poll(async()=> (await log.textContent()).trim().split('\n')).toEqual(lines);}
async function launch(page,name){
 const {example,source}=examples.find(e=>e.example.id==='LAB-25-'+name),section=page.locator('#'+example.id);
 const editor=section.getByRole('textbox'),log=section.getByRole('log');
 await expect(editor).not.toBeEditable();await expect(editor).toHaveValue(source.html);
 await section.getByRole('button',{name:'JavaScript',exact:true}).click();await expect(editor).toHaveValue(source.js);
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=section.frameLocator('iframe');await verify(log,example.expected.logLines);
 return {section,log,frame,example};
}
async function reset(section,log){await section.getByRole('button',{name:'初期化',exact:true}).click();await expect(section.locator('iframe')).toHaveCount(0);await expect(log).toBeEmpty();}
test('LAB-25 FileList and explicit bounded file reading in opaque iframe',async({page})=>{
 await page.goto('./#lab-25');const {section,log,frame,example}=await launch(page,'selection'),e=example.expected;
 const lines=[...e.logLines];
 await expect(frame.getByRole('button',{name:'先頭を読み取る'})).toBeDisabled();
 await frame.getByRole('button',{name:'教材データをセット'}).click();
 lines.push(...e.alternatives.sample);await verify(log,lines);
 await expect(frame.locator('#files')).toHaveText('a.txt | 5 bytes | text/plain\nb.txt | 2 bytes | text/plain');
 await frame.getByRole('button',{name:'先頭を読み取る'}).click();lines.push(...e.alternatives.read);await verify(log,lines);
 await expect(frame.locator('#preview')).toHaveText('AあB');
 await frame.getByRole('button',{name:'選択を解除'}).click();lines.push(...e.alternatives.clear);await verify(log,lines);
 await expect(frame.locator('#preview')).toBeEmpty();
 await frame.locator('#pick').setInputFiles({name:'private-sample.txt',mimeType:'text/plain',buffer:Buffer.from('<b>sample</b>')});
 lines.push('log: "selection" 1 true true');await verify(log,lines);
 await frame.getByRole('button',{name:'先頭を読み取る'}).click();lines.push(...e.alternatives.read);await verify(log,lines);
 await expect(frame.locator('#preview')).toHaveText('<b>sample</b>');await expect(frame.locator('#preview b')).toHaveCount(0);
 expect(await log.textContent()).not.toContain('private-sample');expect(await log.textContent()).not.toContain('<b>');
 await frame.locator('#pick').setInputFiles({name:'large.txt',mimeType:'text/plain',buffer:Buffer.alloc(1025,65)});
 lines.push('log: "selection" 1 true true');await verify(log,lines);
 await frame.getByRole('button',{name:'先頭を読み取る'}).click();await expect(frame.getByRole('status')).toHaveText('1 KiBを超えるため読み取りません');
 await expect(frame.locator('#preview')).toBeEmpty();await verify(log,lines);
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,e.logLines);
 await reset(section,log);
});
test('LAB-25 actual FileReader formats, overlapping read and abort',async({page})=>{
 await page.goto('./#lab-25');const {section,log,frame,example}=await launch(page,'reader'),e=example.expected,lines=[...e.logLines];
 for(const [mode,key,result] of [['readAsText','text','AB'],['readAsArrayBuffer','buffer','65,66'],['readAsDataURL','dataURL','data:text/plain;base64,QUI=']]){
  await frame.getByLabel('読み取り形式').selectOption(mode);await frame.getByRole('button',{name:'読み取り',exact:true}).click();
  lines.push(...e.alternatives[key]);await verify(log,lines);await expect(frame.locator('#result')).toHaveText(result);
 }
 await frame.getByLabel('読み取り形式').selectOption('readAsText');await frame.getByLabel('読み取り中に同じReaderをもう一度呼ぶ').check();
 await frame.getByRole('button',{name:'読み取り',exact:true}).click();lines.push(...e.alternatives.collision);await verify(log,lines);
 await frame.getByLabel('読み取り中に同じReaderをもう一度呼ぶ').uncheck();
 await frame.getByRole('button',{name:'開始直後に中断'}).click();lines.push(...e.alternatives.abort);await verify(log,lines);
 await expect(frame.getByRole('status')).toHaveText('中断');await expect(frame.locator('#result')).toBeEmpty();
 await reset(section,log);await section.getByRole('button',{name:'実行',exact:true}).click();await verify(log,e.logLines);await reset(section,log);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-25 public sources remain inert and linked from DAY-25',async({page})=>{
 await page.goto('http://127.0.0.1:4174/html5_lv2/#lab-25');
 for(const {example,source} of examples){const section=page.locator('#'+example.id);await expect.poll(async()=>section.locator('pre code').allTextContents()).toEqual([source.html,source.js]);}
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.goto('./#day-25/DAY-25-s1');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-25');
});

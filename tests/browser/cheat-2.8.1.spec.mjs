import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.8.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.8.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.8.1');
 const first=page.locator('[id="CHEAT-2.8.1-h01"]'),last=page.locator('[id="CHEAT-2.8.1-h26"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.8.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
 await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last.locator('.cloze-answer')).toBeVisible();
 await first.locator('summary').focus();await page.keyboard.press('Enter');await expect(first.locator('.cloze-answer')).toBeVisible();
 await first.getByRole('button',{name:'要復習',exact:true}).click();await page.getByLabel('要復習のみ').check();await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('show');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(last.locator('.cloze-answer')).toBeVisible();
 await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(last).toBeHidden();
 await page.getByLabel('印刷形式').selectOption('hide');await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(first.locator('.cloze-answer')).toBeHidden();await expect(last).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
 await page.getByLabel('要復習のみ').uncheck();await page.getByRole('button',{name:'全解答を隠す'}).click();await expect(last.locator('.cloze-answer')).toBeHidden();
 const theme=page.getByRole('button',{name:/テーマ/});await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.reload();await expect(page.getByText('要復習 1 / '+holes.length+' 項目')).toBeVisible();
 await expect(page.locator('a[href="#lab-31"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.8.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});



test('CHEAT-2.8.1 actual Worker clone, transfer, environment and error answers',async({page})=>{
 await page.route('http://127.0.0.1:4173/worker-cheat-test',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixed worker test</title>'}));
 await page.goto('http://127.0.0.1:4173/worker-cheat-test');
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.8.1-'+k).answer;
 const result=await page.evaluate(async()=>{
  const url=URL.createObjectURL(new Blob(["self.onmessage=e=>{if(e.data==='error')throw new Error('worker-failure');else if(e.data==='env')self.postMessage([typeof document,typeof window,typeof self]);else self.postMessage(e.data instanceof ArrayBuffer?Array.from(new Uint8Array(e.data)):e.data);}"],{type:'text/javascript'}));
  const worker=new Worker(url);
  const receive=send=>new Promise(resolve=>{worker.onmessage=e=>resolve(e.data);send();});
  try{
   const obj={x:5};let postReturn;const cloned=await receive(()=>{postReturn=String(worker.postMessage(obj));obj.x=9;});
   const buf=new Uint8Array([7,8,9]).buffer;const transferred=await receive(()=>worker.postMessage(buf,[buf]));
   let cloneError;try{worker.postMessage(()=>{});}catch(e){cloneError=e.name;}
   const environment=await receive(()=>worker.postMessage('env'));
   const asyncError=await new Promise(resolve=>{worker.onerror=e=>{e.preventDefault();resolve([e.constructor.name,e.message.includes('worker-failure'),typeof e.filename==='string',e.lineno>0]);};worker.postMessage('error');});
   const terminated=String(worker.terminate());
   return {postReturn,cloned,transferred,byteLength:buf.byteLength,cloneError,environment,asyncError,terminated};
  }finally{worker.terminate();URL.revokeObjectURL(url);}
 });
 expect(result.postReturn).toBe(answer('h08'));expect(String(result.cloned.x)).toBe(answer('h13'));
 expect(String(result.byteLength)).toBe(answer('h15'));expect(String(result.transferred.length)).toBe(answer('h17'));expect(result.transferred).toEqual([7,8,9]);
 expect(result.cloneError).toBe(answer('h19'));expect(result.environment).toEqual([answer('h03'),'undefined','object']);
 expect(result.asyncError).toEqual([answer('h21'),true,true,true]);expect(result.terminated).toBe('undefined');
});

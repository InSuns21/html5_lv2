import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startFixtures} from '../../fixtures/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.6.1.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.6.1 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.6.1');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.6.1');
 const first=page.locator('[id="CHEAT-2.6.1-h01"]'),last=page.locator('[id="CHEAT-2.6.1-h31"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.6.1-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-28"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.6.1');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});


test('CHEAT-2.6.1 real local WebSocket results match answers',async({page})=>{
 const fixtures=await startFixtures({portA:0,portB:0});
 try{
  await page.goto(fixtures.originA);
  const result=await page.evaluate(async()=>{
   const ws=new WebSocket(location.origin.replace(/^http/,'ws')+'/ws');
   const out={h07:String(ws.readyState),urlEnds:ws.url.endsWith('/ws'),h17:null,h27:null,h29:null};
   try{ws.send('early');}catch(e){out.h17=e.name;}
   await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
   out.h08=String(ws.readyState);
   const receive=()=>new Promise((resolve,reject)=>{ws.onmessage=e=>resolve(e.data);ws.onerror=reject;});
   let next=receive();ws.send('地図');out.h20=String(ws.bufferedAmount);out.text=await next;
   next=receive();ws.send(new Uint8Array([1,2,3]));let data=await next;out.h22=data.constructor.name;out.blobSize=data.size;
   ws.binaryType='arraybuffer';next=receive();ws.send(new Uint8Array([4,5,6]));data=await next;out.h23=data.constructor.name;out.h24=[...new Uint8Array(data)].join(',');
   try{ws.close(2000);}catch(e){out.h27=e.name;}
   try{ws.close(1000,'あ'.repeat(42));}catch(e){out.h29=e.name;}
   const closed=new Promise(resolve=>{ws.onclose=e=>{out.h10=String(ws.readyState);out.h26=String(e.code);out.reason=e.reason;out.clean=e.wasClean;resolve();};});
   ws.close(1000,'done');out.h09=String(ws.readyState);await closed;
   const bad=new WebSocket(location.origin.replace(/^http/,'ws')+'/not-ws');
   await new Promise(resolve=>{bad.onclose=e=>{out.h31=String(e.code);resolve();};});
   return out;
  });
  const answer=k=>holes.find(h=>h.id==='CHEAT-2.6.1-'+k).answer;
  const keys=['h07','h08','h09','h10','h17','h20','h22','h23','h24','h26','h27','h29','h31'];
  for(const k of keys)expect(result[k],k).toBe(answer(k));
  expect(result.urlEnds).toBe(true);
  expect(result.text).toBe('地図');expect(result.blobSize).toBe(3);expect(result.reason).toBe('done');expect(result.clean).toBe(true);
 }finally{await fixtures.close();}
});

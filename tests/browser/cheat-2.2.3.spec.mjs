import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.3.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.3 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.3');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.3');
 const first=page.locator('[id="CHEAT-2.2.3-h01"]'),last=page.locator('[id="CHEAT-2.2.3-h63"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.3-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await page.getByRole('button',{name:'全解答を表示'}).click();
 await expect(page.locator('a[href="#lab-16"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.3');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.2.3 real Window, geometry, scrolling, timer and listener answers',async({page})=>{
 await page.goto('/#cheat-2.2.3');
 const result=await page.evaluate(async()=>{
  const x={};
  x.window=[window.window===window,window===globalThis,new window.URL('https://example.com/a').pathname];
  try{new Window()}catch(e){x.constructor=e.name}
  const frame=document.createElement('iframe');frame.width='200';frame.height='100';frame.style.cssText='position:fixed;top:0;left:0';
  document.body.append(frame);
  try{const w=frame.contentWindow;w.document.body.style.cssText='margin:0;height:2000px;width:2000px;';w.scrollTo(0,100);w.scrollBy(0,50);x.scroll=w.scrollY;w.scrollTo(40,20);x.coordinates=[w.scrollX,w.scrollY,w.scrollX===w.pageXOffset,w.scrollY===w.pageYOffset];x.geometry=['innerWidth','innerHeight','outerWidth','outerHeight','screenX','screenY','scrollX','scrollY'].map(k=>typeof w[k]);}finally{frame.remove()}
  const order=['A'];await new Promise(resolve=>{setTimeout(()=>{order.push('C');resolve()},0);Promise.resolve().then(()=>order.push('M'));order.push('B')});x.order=order.join(',');
  let count=0,cancelled=0;const t=setTimeout(()=>cancelled++,0);clearTimeout(t);x.timerId=Number.isInteger(t)&&t>0;
  await new Promise(resolve=>{const i=setInterval(()=>{if(++count===3){clearInterval(i);resolve()}},5)});await new Promise(r=>setTimeout(r,30));x.count=count;x.cancelled=cancelled;
  let n=0;const f=()=>n++;window.addEventListener('resize',f);window.dispatchEvent(new Event('resize'));window.removeEventListener('resize',f);window.dispatchEvent(new Event('resize'));x.events=n;
  return x;
 });
 const a=(s,i)=>doc.sections[s].blocks.filter(b=>b.type==='cloze')[i].answer;
 expect(result.window.map(String)).toEqual([a(0,1),a(0,2),a(0,3)]);expect(result.constructor).toBe(a(0,5));
 expect(String(result.scroll)).toBe(a(3,8));expect(result.coordinates).toEqual([40,20,true,true]);expect(result.geometry).toEqual(Array(8).fill('number'));
 expect(result.order).toBe(a(5,6));expect(String(result.count)).toBe(a(5,8));expect(result.timerId).toBe(true);expect(result.cancelled).toBe(0);expect(String(result.events)).toBe(a(6,5));
});
test('CHEAT-2.2.3 actual alert, confirm and prompt return values',async({page})=>{
 await page.goto('/#cheat-2.2.3');
 const a=i=>doc.sections[2].blocks.filter(b=>b.type==='cloze')[i].answer;
 page.once('dialog',d=>d.accept());expect(await page.evaluate(()=>String(alert('test')))).toBe(a(1));
 for(const [accept,expected] of [[true,a(3)],[false,a(4)]]){
  page.once('dialog',d=>accept?d.accept():d.dismiss());expect(await page.evaluate(()=>String(confirm('test')))).toBe(expected);
 }
 page.once('dialog',d=>d.accept('3'));expect(await page.evaluate(()=>typeof prompt('数量','3'))).toBe(a(6));
 page.once('dialog',d=>d.accept(''));expect(await page.evaluate(()=>prompt('test'))).toBe('');
 page.once('dialog',d=>d.dismiss());expect(String(await page.evaluate(()=>prompt('test')))).toBe(a(8));
});
test('CHEAT-2.2.3 actual open and close after user gesture',async({page})=>{
 await page.goto('/#cheat-2.2.3');
 await page.evaluate(()=>{const b=document.createElement('button');b.id='window-cheat-popup';b.textContent='test popup';b.style.cssText='position:fixed;top:0;left:0;z-index:99999';b.onclick=()=>{const w=window.open('about:blank','_blank');if(w){window.cheatPopup=[w.closed];w.close();window.cheatPopup.push(w.closed)}else window.cheatPopup=null};document.body.append(b)});
 await page.locator('#window-cheat-popup').click();
 expect(await page.evaluate(()=>window.cheatPopup)).toEqual([false,true]);
});
test('CHEAT-2.2.3 postMessage delivery, origin, source, clone and order',async({page})=>{
 await page.goto('/#cheat-2.2.3');
 const result=await page.evaluate(()=>new Promise((resolve,reject)=>{
  const logs=[],payload={kind:'cheat-223-test',n:1};
  let error;
  const finish=setTimeout(()=>{window.removeEventListener('message',receive);reject(new Error('message missing'))},2000);
  function receive(e){
   if(e.source!==window||e.origin!==location.origin||e.data?.kind!=='cheat-223-test')return;
   logs.push(e.data.n);
   if(e.data.n===999)return;
   window.removeEventListener('message',receive);clearTimeout(finish);
   resolve({logs,type:e instanceof MessageEvent,origin:e.origin===location.origin,source:e.source===window,error,local:payload.n});
  }
  window.addEventListener('message',receive);logs.push('before');
  window.postMessage({kind:'cheat-223-test',n:999},'https://example.invalid');
  window.postMessage(payload,location.origin);payload.n=2;
  try{window.postMessage(()=>{},location.origin)}catch(e){error=e.name}
  logs.push('after');
 }));
 const a=i=>doc.sections[4].blocks.filter(b=>b.type==='cloze')[i].answer;
 expect(result.logs).toEqual(['before','after',Number(a(8))]);expect(result.type).toBe(true);expect(result.origin).toBe(true);expect(result.source).toBe(true);expect(result.error).toBe(a(9));expect(result.local).toBe(2);
});

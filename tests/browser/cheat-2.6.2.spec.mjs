import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startXhrLab} from '../../content/labs/27/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.6.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.6.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.6.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.6.2');
 const first=page.locator('[id="CHEAT-2.6.2-h01"]'),last=page.locator('[id="CHEAT-2.6.2-h54"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.6.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-27"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.6.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});


test('CHEAT-2.6.2 real XHR states, response, abort, timeout and CORS',async({page})=>{
 const lab=await startXhrLab({portA:0,portB:0});
 try{
  await page.goto(lab.originA);
  const result=await page.evaluate(async()=>{
   const out={};const x=new XMLHttpRequest();out.initial=String(x.readyState);out.timeoutDefault=String(x.timeout);out.credentials=String(x.withCredentials);
   try{x.send();}catch(e){out.beforeOpen=e.name;}
   x.open('GET','/api/json');out.opened=String(x.readyState);x.responseType='json';
   const done=x=>new Promise(resolve=>{for(const name of ['load','error','timeout','abort'])x.addEventListener(name,()=>resolve(name),{once:true});});
   let finished=done(x);x.send();out.jsonEvent=await finished;out.done=String(x.readyState);out.json=String(x.response.value);out.header=x.getResponseHeader('X-Lab');out.missing=String(x.getResponseHeader('X-Missing'));out.allHeaders=x.getAllResponseHeaders().includes('x-lab: fixed');
   const binary=new XMLHttpRequest();binary.open('GET','/api/json');binary.responseType='arraybuffer';finished=done(binary);binary.send();await finished;out.binary=binary.response.constructor.name;try{binary.responseText;}catch(e){out.responseTextError=e.name;}
   const notFound=new XMLHttpRequest();notFound.open('GET','/api/status/404');finished=done(notFound);notFound.send();out.notFoundEvent=await finished;out.notFoundStatus=String(notFound.status);
   const abort=new XMLHttpRequest();abort.open('GET','/api/slow');const events=[];for(const e of ['loadstart','abort','load','loadend'])abort.addEventListener(e,()=>events.push(e));abort.send();abort.abort();out.abortEvents=events.join(',');out.abortState=String(abort.readyState);
   const timeout=new XMLHttpRequest();timeout.open('GET','/api/slow');timeout.timeout=50;finished=done(timeout);timeout.send();out.timeoutEvent=await finished;out.timeoutStatus=String(timeout.status);
   const peer=document.querySelector('meta[name="peer"]').content;
   const deny=new XMLHttpRequest();deny.open('GET',peer+'/api/cors/deny');finished=done(deny);deny.send();out.denyEvent=await finished;out.denyStatus=String(deny.status);
   const allow=new XMLHttpRequest();allow.open('GET',peer+'/api/cors/allow');finished=done(allow);allow.send();out.allowEvent=await finished;out.allowHeader=allow.getResponseHeader('X-Lab');
   return out;
  });
  const answer=k=>holes.find(h=>h.id==='CHEAT-2.6.2-'+k).answer;
  const mapping={initial:'h09',opened:'h10',done:'h13',beforeOpen:'h06',json:'h23',header:'h29',missing:'h30',binary:'h24',responseTextError:'h06',notFoundEvent:'h17',notFoundStatus:'h18',abortEvents:'h46',abortState:'h09',timeoutDefault:'h09',timeoutStatus:'h09',credentials:'h49',denyStatus:'h09',allowHeader:'h29'};
  for(const [name,k] of Object.entries(mapping))expect(result[name],name).toBe(answer(k));
  expect(result.jsonEvent).toBe('load');expect(result.allHeaders).toBe(true);expect(result.timeoutEvent).toBe('timeout');expect(result.denyEvent).toBe('error');expect(result.allowEvent).toBe('load');
 }finally{await page.goto('about:blank');await lab.close();}
});

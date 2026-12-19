import {test,expect} from '@playwright/test';
import {startSseLab} from '../../content/labs/29/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.6.3.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.6.3 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.6.3');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.6.3');
 const first=page.locator('[id="CHEAT-2.6.3-h01"]'),last=page.locator('[id="CHEAT-2.6.3-h27"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.6.3-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-29"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.6.3');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});


test('CHEAT-2.6.3 real event stream and state answers',async({page})=>{
 const headers=[];const lab=await startSseLab({port:0,onResume:id=>headers.push(id)});
 try{
 await page.goto(lab.origin);
 const result=await page.evaluate(async()=>{
  const out={};
  const source=new EventSource('/format');out.connecting=String(source.readyState);out.constant=String(EventSource.CLOSED);
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('format timeout')),8000);
   out.messages=[];out.named=[];
   source.onopen=()=>{out.open=String(source.readyState);};
   source.onmessage=e=>out.messages.push([e.data,e.lastEventId]);
   source.addEventListener('progress',e=>out.named.push([e.data,e.lastEventId]));
   source.onerror=()=>{out.reconnecting=String(source.readyState);source.close();out.closed=String(source.readyState);clearTimeout(timer);resolve();};
  });
  await new Promise((resolve,reject)=>{
   const source=new EventSource('/resume');const timer=setTimeout(()=>{source.close();reject(Error('resume timeout'));},8000);
   out.resume=[];source.onmessage=e=>out.resume.push(e.lastEventId);
   source.onerror=()=>{if(source.readyState===EventSource.CLOSED){clearTimeout(timer);resolve();}};
  });
  return out;
 });
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.6.3-'+k).answer;
 expect(result.connecting).toBe(answer('h04'));expect(result.open).toBe(answer('h05'));expect(result.constant).toBe(answer('h06'));expect(result.closed).toBe(answer('h06'));
 expect(result.reconnecting).toBe(answer('h23'));expect(result.messages).toEqual([['地図\n更新','7'],['reset','']]);expect(String(result.messages[0][0].split('\n').length-1)).toBe(answer('h18'));
 expect(result.named).toEqual([['42','7']]);expect(result.resume).toEqual(['1','2']);expect(headers).toEqual(['','1','2']);
 }finally{await page.goto('about:blank');await lab.close();}
});

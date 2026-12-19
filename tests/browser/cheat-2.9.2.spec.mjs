import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.9.2.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.9.2 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.9.2');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.9.2');
 const first=page.locator('[id="CHEAT-2.9.2-h01"]'),last=page.locator('[id="CHEAT-2.9.2-h39"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.9.2-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await expect(page.locator('a[href="#lab-35"]').last()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.9.2');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.9.2 Chromium secure contexts and mixed fetch',async({browser})=>{
 const ctx=await browser.newContext(),received=[];
 const answer=n=>holes.find(h=>h.id==='CHEAT-2.9.2-h'+String(n).padStart(2,'0')).answer;
 try{
  await ctx.route('**/*',async r=>{
   const u=new URL(r.request().url());received.push(u.href);
   if(!['lesson.test','127.0.0.1','localhost','[::1]','192.168.1.10'].includes(u.hostname))return r.abort();
   if(u.pathname==='/data')return r.fulfill({contentType:'text/plain',body:'fixture'});
   return r.fulfill({contentType:'text/html',body:u.pathname==='/parent'?'<!doctype html><iframe src="https://lesson.test/child"></iframe>':'<!doctype html><title>Context test</title>'});
  });
  const p=await ctx.newPage();
  const values=target=>target.evaluate(()=>[String(isSecureContext),typeof crypto.subtle,typeof crypto.getRandomValues]);
  const fetchData=()=>p.evaluate(async()=>{try{return await (await fetch('http://lesson.test/data')).text();}catch(e){return e.name;}});
  for(const [url,n] of [['https://lesson.test/',25],['http://lesson.test/',26],['http://localhost/',27],['http://127.0.0.1:4173/',28],['http://[::1]/',29],['http://192.168.1.10/',30]]){
   await p.goto(url);const secure=answer(n);
   expect(await values(p)).toEqual([secure,secure==='true'?answer(33):answer(34),answer(35)]);
   if(url==='http://lesson.test/')expect(await fetchData()).toBe('fixture');
   if(url==='https://lesson.test/'){received.length=0;expect(await fetchData()).toBe('TypeError');expect(received).not.toContain('http://lesson.test/data');}
  }
  await p.goto('http://lesson.test/parent');const child=p.frames().find(f=>f.url()==='https://lesson.test/child');expect(child).toBeTruthy();
  expect(await values(child)).toEqual([answer(31),answer(34),answer(35)]);
 }finally{await ctx.close();}
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/cheatsheets/2.2.6.json',import.meta.url),'utf8'));
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.6 actual sheet controls, weak filter, print, theme and links',async({page})=>{
 await page.goto('/#cheat-2.2.6');await expect(page.getByRole('heading',{level:1})).toContainText('CHEAT-2.2.6');
 const first=page.locator('[id="CHEAT-2.2.6-h01"]'),last=page.locator('[id="CHEAT-2.2.6-h30"]');
 await expect(page.locator('details.cloze')).toHaveCount(holes.length);await expect(first.locator('.cloze-answer')).toBeHidden();
 await page.getByRole('button',{name:'全解答を表示'}).click();
 for(const h of holes)await expect(page.locator('[id="'+h.id+'"] .cloze-answer')).toHaveText(h.answer);
 await page.locator('[id="CHEAT-2.2.6-s1"]').getByRole('button',{name:'この節の解答を隠す'}).click();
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
 await last.locator('summary').click();
 const link=last.locator('a[href="#lab-18"]');await expect(link).toBeVisible();await link.click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-18');
 await page.goto('http://127.0.0.1:4174/html5_lv2/#cheat-2.2.6');await expect(page.locator('details.cloze')).toHaveCount(holes.length);
});

test('CHEAT-2.2.6 actual Chromium console events, values and control flow',async({page})=>{
 await page.goto('about:blank');const messages=[];const session=await page.context().newCDPSession(page);
 await session.send('Runtime.enable');session.on('Runtime.consoleAPICalled',m=>messages.push(m));
 const result=await page.evaluate(()=>{
   console.debug('detail');console.info('info');console.warn('warn');console.error('failed');
   console.log('after');const returned=console.log('count',3);
   console.assert(3>2,'A');console.assert(3<2,'B');console.assert(0,'zero');
   console.assert(false,'bad');console.log('next');
   function outer(){inner();}function inner(){console.trace('path');}outer();
   console.dirxml(document.createElement('button'));
   return {returned:typeof returned,body:document.body.textContent};
 });
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.2.6-'+k).answer;
 expect(result.returned).toBe(answer('h08'));expect(result.body).toBe('');
 await expect.poll(()=>messages.filter(m=>['debug','info','warning','error','log'].includes(m.type)).slice(0,6).map(m=>[m.type,m.args[0]?.value])).toEqual([['debug','detail'],['info','info'],['warning','warn'],['error','failed'],['log',answer('h06')],['log','count']]);
 await expect.poll(()=>messages.filter(m=>m.type==='assert').length).toBe(3);
 const assertions=messages.filter(m=>m.type==='assert').flatMap(m=>m.args.map(a=>String(a.value)));
 expect(assertions.some(v=>v.includes(answer('h11')))).toBeTruthy();
 expect(assertions.some(v=>v==='A'||v.endsWith(': A'))).toBeFalsy();
 expect(assertions.some(v=>v.includes('zero'))).toBeTruthy();
 await expect.poll(()=>messages.some(m=>m.type==='log'&&m.args[0]?.value==='next')).toBeTruthy();
 await expect.poll(()=>messages.some(m=>m.type==='trace'&&m.stackTrace?.callFrames?.some(f=>f.functionName===answer('h15')))).toBeTruthy();
 await expect.poll(()=>messages.some(m=>m.type==='dirxml')).toBeTruthy();
 await session.detach();
});

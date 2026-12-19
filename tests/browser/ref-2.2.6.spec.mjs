import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.6.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const get=slug=>items.find(i=>i.id==='REF-2.2.6-'+slug);
test('REF-2.2.6 real dictionary search, keyboard, links, themes and public anchor',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('２.２.６ console.assert()');
 const result=page.locator('#results').getByRole('link',{name:'console.assert()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const article=page.locator('[id="REF-2.2.6-assert"]');await expect(article.getByRole('heading',{level:3})).toBeFocused();await expect(article.locator('pre code').first()).toHaveText(get('assert').syntax);
 await expect(article.getByText('undefined — 値を返しません。')).toBeVisible();
 await expect(article.getByRole('columnheader',{name:'必須・既定値'})).toBeVisible();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.2.6');
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-18/}).click();await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.6/}).click();
 await page.goto('/#ref-2.2.6/REF-2.2.6-s2');await expect(page.locator('[id="REF-2.2.6-s2"]').getByRole('heading',{level:2})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});for(const mode of ['light','dark']){await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode);for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.6/REF-2.2.6-profileEnd');await expect(page.locator('[id="REF-2.2.6-profileEnd"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.2.6 actual Chromium example diagnostics and CPU profile',async({page})=>{
 await page.goto('about:blank');const messages=[];const session=await page.context().newCDPSession(page);
 await session.send('Runtime.enable');session.on('Runtime.consoleAPICalled',m=>messages.push(m));await session.send('Profiler.enable');
 const run=slug=>page.evaluate(code=>new Function(code)(),get(slug).example.code);
 for(const slug of ['log','debug','info','warn','error','assert','trace','dirxml','time','timeEnd'])await run(slug);
 await expect.poll(()=>messages.filter(m=>['log','debug','info','warning','error'].includes(m.type)).slice(0,7).map(m=>[m.type,m.args[0]?.value])).toEqual([['log','count'],['debug','detail'],['info','loaded'],['warning','retry'],['error','failed'],['log','after'],['log','next']]);
 await expect.poll(()=>messages.filter(m=>m.type==='assert').length).toBe(1);
 expect(messages.filter(m=>m.type==='assert').some(m=>m.args.some(a=>String(a.value).includes('bad')))).toBeTruthy();
 await expect.poll(()=>messages.some(m=>m.type==='trace'&&['inner','outer'].every(n=>m.stackTrace?.callFrames?.some(f=>f.functionName===n)))).toBeTruthy();
 await expect.poll(()=>messages.some(m=>m.type==='dirxml')).toBeTruthy();
 for(const [slug,label] of [['profile','work'],['profileEnd','end-demo']]){
  const record=new Promise(resolve=>session.once('Profiler.consoleProfileFinished',resolve));
  const [,event]=await Promise.all([run(slug),record]);expect(event.title).toBe(label);expect(event.profile.nodes.length).toBeGreaterThan(0);expect(event.profile.endTime).toBeGreaterThanOrEqual(event.profile.startTime);
 }
 await session.send('Profiler.disable');await session.detach();
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {expected} from '../fixtures/day-23.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.5.1.json',import.meta.url),'utf8'));
const examples=doc.sections.flatMap(s=>s.blocks.filter(b=>b.type==='code').map(b=>b.code));
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('REF-2.5.1 visible code and real storage on isolated fixture origin',async({page,context})=>{
 await page.goto('/#ref-2.5.1');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.5.1');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'REF-2.5.1 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#ref-2.5.1/REF-2.5.1-s5');await expect(page.getByRole('heading',{name:'storageイベントで他文書の変更を受け取る',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.1');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});
test('REF-2.5.1 actual shared storage, events and origin boundaries',async({context})=>{
 const a=await context.newPage(),b=await context.newPage(),other=await context.newPage();
 await a.goto(f.originA);await b.goto(f.originA);await other.goto(f.originB);
 for(const p of [a,b,other])await p.evaluate(()=>{window.observed=[];window.addEventListener('storage',e=>window.observed.push([e.key,e.oldValue,e.newValue,e.url,e.storageArea===localStorage]));});
 await a.evaluate(()=>{localStorage.setItem('day23:event','1');sessionStorage.setItem('day23:event','S');});
 await expect.poll(()=>b.evaluate(()=>window.observed)).toEqual([['day23:event',null,'1',f.originA+'/',true]]);
 expect(await b.evaluate(()=>[localStorage.getItem('day23:event'),sessionStorage.getItem('day23:event')])).toEqual(['1',null]);
 expect(await other.evaluate(()=>localStorage.getItem('day23:event'))).toBeNull();
 await a.evaluate(()=>localStorage.setItem('day23:event','2'));
 await expect.poll(()=>b.evaluate(()=>window.observed.length)).toBe(2);
 await a.evaluate(()=>localStorage.removeItem('day23:event'));
 await expect.poll(()=>b.evaluate(()=>window.observed)).toEqual([['day23:event',null,'1',f.originA+'/',true],['day23:event','1','2',f.originA+'/',true],['day23:event','2',null,f.originA+'/',true]]);
 expect(await a.evaluate(()=>window.observed)).toEqual([]);expect(await other.evaluate(()=>window.observed)).toEqual([]);
 await a.reload();expect(await a.evaluate(()=>sessionStorage.getItem('day23:event'))).toBe('S');
});

test('REF-2.5.1 no-op notifications and clear',async({context})=>{const a=await context.newPage(),b=await context.newPage();await a.goto(f.originA);await b.goto(f.originA);await b.evaluate(()=>{window.observed=[];window.addEventListener('storage',e=>window.observed.push([e.key,e.oldValue,e.newValue]));});await a.evaluate(()=>{localStorage.setItem('ref251:k','1');localStorage.setItem('ref251:k','1');localStorage.removeItem('ref251:missing');localStorage.clear();localStorage.clear();localStorage.setItem('ref251:sentinel','end');});await expect.poll(()=>b.evaluate(()=>window.observed)).toEqual([['ref251:k',null,'1'],[null,null,null],['ref251:sentinel',null,'end']]);});
test('REF-2.5.1 related links',async({page})=>{await page.goto('/#ref-2.5.1');await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-23/}).click();await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.1/}).click();await expect(page.locator('a[href="#lab-23"]').first()).toBeVisible();});

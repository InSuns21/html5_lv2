import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-23.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('DAY-23 visible code and real storage on isolated fixture origin',async({page,context})=>{
 await page.goto('/#day-23');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-23');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'DAY-23 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-23/DAY-23-s6');await expect(page.getByRole('heading',{name:'storageイベントの配送',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-23');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});
test('DAY-23 actual shared storage, events and origin boundaries',async({context})=>{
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

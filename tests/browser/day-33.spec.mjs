import {test,expect} from '@playwright/test';
import {examples,historicalExpected} from '../fixtures/day-33.mjs';
test('DAY-33 historical models, actual navigator state and public lesson',async({page,context})=>{
 await page.goto('/#day-33');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-33');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();const url='http://127.0.0.1:4173/offline-lesson';await isolated.route(url,r=>r.fulfill({contentType:'text/html',body:'<!doctype html><title>Offline lesson test</title>'}));await isolated.goto(url);
 const run=source=>isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:(...a)=>logs.push(a.map(String).join(' '))});return logs;},source);
 try{for(const [i,source] of examples.entries()){expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);const logs=await run(source);if(i<3)expect(logs).toEqual(historicalExpected[i]);else if(i===3)expect(logs).toEqual(['boolean','possibly-online']);else expect(logs).toEqual(['online','online']);}
 await isolated.evaluate(()=>{window.__stateEvents=[];for(const name of ['online','offline'])window.addEventListener(name,()=>window.__stateEvents.push(name));});await context.setOffline(true);await expect.poll(()=>isolated.evaluate(()=>navigator.onLine)).toBe(false);await expect.poll(()=>isolated.evaluate(()=>window.__stateEvents)).toEqual(['offline']);expect(await run(examples[3])).toEqual(['boolean','offline']);expect(await run(examples[4])).toEqual(['offline','offline']);await context.setOffline(false);await expect.poll(()=>isolated.evaluate(()=>navigator.onLine)).toBe(true);await expect.poll(()=>isolated.evaluate(()=>window.__stateEvents)).toEqual(['offline','offline','online']);
 }finally{await context.setOffline(false);await isolated.close();}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-33/DAY-33-s2');await expect(page.getByRole('heading',{name:'旧マニフェストと更新条件',exact:true})).toBeFocused();await page.goto('http://127.0.0.1:4174/html5_lv2/#day-33');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

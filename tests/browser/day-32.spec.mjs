import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/day-32.mjs';
test('DAY-32 actual clock, visibility properties and timing entries',async({page,context})=>{
 await page.goto('/#day-32');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-32');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();const url='http://127.0.0.1:4173/timing-test';await isolated.route(url,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixed timing test</title>'}));await isolated.goto(url,{waitUntil:'load'});await isolated.waitForFunction(()=>performance.getEntriesByType('navigation')[0]?.loadEventEnd>0);
 const expected=[['50005000','true true'],null,['15','35 25','80 40'],['navigation 0','true','true','true'],['true','true']];
 for(const [i,source] of examples.entries()){expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);const logs=await isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:(...a)=>logs.push(a.map(String).join(' '))});return logs;},source);if(i===1){expect(logs[0]).toBe('true');expect(['pause','resume']).toContain(logs[1]);expect(logs).toHaveLength(2);}else expect(logs).toEqual(expected[i]);}
 await isolated.close();for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-32/DAY-32-s2');await expect(page.getByRole('heading',{name:'見えていないページの処理を減らす',exact:true})).toBeFocused();await page.goto('http://127.0.0.1:4174/html5_lv2/#day-32');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

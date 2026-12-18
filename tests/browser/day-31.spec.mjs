import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-31.mjs';
test('DAY-31 real workers, cloned and transferred values, and errors',async({page,context})=>{
 await page.goto('/#day-31');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-31');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.route('http://127.0.0.1:4173/worker-test',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><title>Fixed worker test</title>'}));await isolated.goto('http://127.0.0.1:4173/worker-test');
 for(const [i,source] of examples.entries()){expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);expect(logs,'DAY-31 example '+(i+1)).toEqual(expected[i]);}
 await isolated.close();for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-31/DAY-31-s2');await expect(page.getByRole('heading',{name:'Workerの作成・送信・終了',exact:true})).toBeFocused();await page.goto('http://127.0.0.1:4174/html5_lv2/#day-31');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

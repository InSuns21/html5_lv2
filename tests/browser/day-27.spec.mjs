import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-27.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('DAY-27 displayed examples use real XHR, HTTP and CORS',async({page,context})=>{
 await page.goto('/#day-27');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-27');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
  expect(logs,'DAY-27 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-27/DAY-27-s2');await expect(page.getByRole('heading',{name:'通信状態とHTTP結果を分ける',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-27');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

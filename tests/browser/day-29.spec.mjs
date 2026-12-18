import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-29.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('DAY-29 real SSE lifecycle, reconnect and invalid MIME',async({page,context})=>{
 await page.goto('/#day-29');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-29');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
  expect(logs,'DAY-29 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-29/DAY-29-s2');await expect(page.getByRole('heading',{name:'EventSourceの接続状態とイベント',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-29');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

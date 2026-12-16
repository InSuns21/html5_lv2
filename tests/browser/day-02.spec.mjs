import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-02.mjs';
test('DAY-02 actual browser semantics and content',async({page})=>{
 await page.goto('/#day-02');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-02');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'DAY-02 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-02/DAY-02-s7');await expect(page.getByRole('heading',{name:'var・let・constの使い分け',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-02');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

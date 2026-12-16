import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-13.mjs';
test('DAY-13 DOM event semantics, visible source and navigation',async({page})=>{
 await page.goto('/#day-13');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-13');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'DAY-13 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-13/DAY-13-s3');
 await expect(page.getByRole('heading',{name:'キャプチャ・ターゲット・バブリング',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-13');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-13');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

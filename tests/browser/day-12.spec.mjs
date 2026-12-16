import {test,expect} from '@playwright/test';
import {examples,expected,doc} from '../fixtures/day-12.mjs';
test('DAY-12 selectors and forms semantics, visible source and navigation',async({page})=>{
 await page.goto('/#day-12');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-12');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'DAY-12 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-12/DAY-12-s3');
 await expect(page.getByRole('heading',{name:'静的な結果とライブコレクションを比較する',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-12');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-12');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

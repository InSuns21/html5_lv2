import {test,expect} from '@playwright/test';
import {examples,expected,doc} from '../fixtures/day-14.mjs';
test('DAY-14 input event semantics, visible source and navigation',async({page})=>{
 await page.goto('/#day-14');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-14');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(String(v))});return logs;},code);
  expect(logs,'DAY-14 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-14/DAY-14-s3');
 await expect(page.getByRole('heading',{name:'フォーム入力の途中と確定を区別する',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-14');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-14');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

test('DAY-14 real parser and load ordering',async({page})=>{
 await page.route('http://example.test/day14',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><html><head><script>window.events=[];document.addEventListener('DOMContentLoaded',()=>events.push('dom:'+document.readyState));window.addEventListener('load',()=>events.push('load:'+document.readyState));</script><script defer src="/defer.js"></script></head><body><img src="/pixel.svg"></body></html>`}));
 await page.route('http://example.test/defer.js',route=>route.fulfill({contentType:'application/javascript',body:"events.push('defer:'+document.readyState)"}));
 await page.route('http://example.test/pixel.svg',route=>route.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"/>'}));
 await page.goto('http://example.test/day14');
 expect(await page.evaluate(()=>window.events)).toEqual(['defer:interactive','dom:interactive','load:complete']);
});

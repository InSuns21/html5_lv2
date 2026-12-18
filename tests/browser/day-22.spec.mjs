import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/day-22.mjs';
const expected=[['true','true','true false 0','0 0 0','true false true','0.25 true'],['3 true true','true true','play,playing,pause','true 0 0'],['true','4','true'],['32 32','true']];
test('DAY-22 actual media playback, pause, load, errors and video frame drawing',async({page})=>{
 for(const [i,code] of examples.entries()){
  await page.goto('about:blank');const logs=[],errors=[];
  const onLog=m=>{if(m.type()==='log')logs.push(m.text());};
  const onError=e=>errors.push(e.message);
  page.on('console',onLog);page.on('pageerror',onError);
  try{await page.evaluate(code=>new Function(code)(),code);await expect.poll(()=>logs,{timeout:10000}).toEqual(expected[i]);expect(errors).toEqual([]);}
  finally{page.off('console',onLog);page.off('pageerror',onError);}
 }
});
test('DAY-22 lesson source, responsive layout and public build',async({page})=>{
 await page.goto('/#day-22');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-22');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries())expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-22');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-22');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

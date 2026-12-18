import {test,expect} from '@playwright/test';
import {examples} from '../fixtures/day-21.mjs';
const expected=[['true','true','80','20'],['20','40','30'],['1'],['translateX(30px)','true'],['0'],['2']];
test('DAY-21 actual SVG DOM, frame reservation, elapsed time and cancellation',async({page})=>{
 for(const [i,code] of examples.entries()){
  await page.goto('about:blank');const logs=[],errors=[];
  const onLog=m=>{if(m.type()==='log')logs.push(m.text());};
  const onError=e=>errors.push(e.message);
  page.on('console',onLog);page.on('pageerror',onError);
  try{await page.evaluate(code=>new Function(code)(),code);await expect.poll(()=>logs).toEqual(expected[i]);expect(errors).toEqual([]);}
  finally{page.off('console',onLog);page.off('pageerror',onError);}
 }
});
test('DAY-21 lesson source, responsive layout and public build',async({page})=>{
 await page.goto('/#day-21');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-21');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries())expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-21');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-21');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

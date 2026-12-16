import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-09.mjs';
test('DAY-09 real browser order, content and responsive navigation',async({page})=>{
 await page.goto('/#day-09');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-09');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(({code,count})=>new Promise((resolve,reject)=>{
   const logs=[],timer=setTimeout(()=>reject(Error('missing logs '+JSON.stringify(logs))),2000);
   function log(...args){logs.push(args);if(logs.length===count){clearTimeout(timer);setTimeout(()=>resolve(logs),20);}}
   try{new Function('console',code)({log});}catch(e){clearTimeout(timer);reject(e);}
  }),{code,count:expected[i].length});
  expect(logs,'DAY-09 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-09/DAY-09-s6');
 await expect(page.getByRole('heading',{name:'イベントループ：タスクとマイクロタスク',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-09');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-09');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

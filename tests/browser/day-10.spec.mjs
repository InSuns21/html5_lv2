import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-10.mjs';
test('DAY-10 real browser async results and responsive navigation',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/DAY-10.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
 }
 await page.goto('/#day-10');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-10');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(({code,count})=>new Promise((resolve,reject)=>{
   const logs=[],timer=setTimeout(()=>reject(Error('missing logs '+JSON.stringify(logs))),2000);
   function log(...args){logs.push(args);if(logs.length===count){clearTimeout(timer);setTimeout(()=>resolve(logs),20);}}
   try{new Function('console',code)({log});}catch(e){clearTimeout(timer);reject(e);}
  }),{code,count:expected[i].length});
  expect(logs,'DAY-10 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-10/DAY-10-s6');
 await expect(page.getByRole('heading',{name:'逐次処理と並行処理を区別する',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 if(entry.ready){
  await page.goto('http://127.0.0.1:4174/html5_lv2/#day-10');
  await expect(page.getByRole('heading',{level:1})).toContainText('DAY-10');
  await expect(page.locator('main pre code')).toHaveCount(examples.length);
 }
});

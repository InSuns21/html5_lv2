import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-08.mjs';
test('DAY-08 code results and responsive navigation',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/DAY-08.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
 }
 await page.goto('/#day-08');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-08');
 await expect(page.getByRole('heading',{name:'変数の有効範囲と再代入',exact:true})).toBeVisible();
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(source=>{const values=[];new Function('console',source)({log:(...args)=>values.push(args)});return values;},code);
  expect(logs,'DAY-08 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-08/DAY-08-s5');
 await expect(page.getByRole('heading',{name:'スプレッド構文で要素を展開する',exact:true})).toBeFocused();
 if(entry.ready){
  await page.goto('http://127.0.0.1:4174/html5_lv2/#day-08');
  await expect(page.getByRole('heading',{level:1})).toContainText('DAY-08');
  await expect(page.locator('main pre code')).toHaveCount(examples.length);
 }
});

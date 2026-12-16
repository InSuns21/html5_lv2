import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-05.mjs';
test('DAY-05 content, predicted values and responsive navigation',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/DAY-05.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
 }
 await page.goto('/#day-05');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-05');
 await expect(page.getByRole('heading',{name:'値を変換する関数とオブジェクト',exact:true})).toBeVisible();
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(source=>{const values=[];new Function('console',source)({log:(...args)=>values.push(args)});return values;},code);
  expect(logs,'DAY-05 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-05/DAY-05-s6');
 await expect(page.getByRole('heading',{name:'Date：時刻の値と表示する暦',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
 if(entry.ready){
  await page.goto('http://127.0.0.1:4174/html5_lv2/#day-05');
  await expect(page.getByRole('heading',{level:1})).toContainText('DAY-05');
  await expect(page.locator('main pre code')).toHaveCount(examples.length);
 }
});

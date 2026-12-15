import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-03.mjs';
test('DAY-03 real content preview and all predicted code results',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 // During initial PR validation the plan is still in progress. Test the real
 // authored document through the same rendering path without publishing it.
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/DAY-03.json',r=>r.fulfill({json:{...doc,status:'verified'}}));
 }
 await page.goto('/#day-03');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-03');
 await expect(page.getByRole('heading',{name:'式を読む順序',exact:true})).toBeVisible();
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  // Only repository-owned snippets are executed here, in the browser test.
  // The learning site itself does not execute any lesson code.
  const logs=await page.evaluate(source=>{const values=[];new Function('console',source)({log:(...args)=>values.push(args)});return values;},code);
  expect(logs,'DAY-03 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-03/DAY-03-s6');
 await expect(page.getByRole('heading',{name:'論理演算子・短絡評価',exact:true})).toBeFocused();
 await expect(page.getByRole('heading',{name:'出典',exact:true})).toBeVisible();
});

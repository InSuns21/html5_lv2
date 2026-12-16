import {test,expect} from '@playwright/test';
import {doc,examples,expected} from '../fixtures/day-06.mjs';
test('DAY-06 code results and responsive navigation',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 const entry=catalog.entries.find(e=>e.id===doc.id);
 if(!entry.ready){
  await page.route('**/data/catalog.json',r=>r.fulfill({json:{...catalog,entries:catalog.entries.map(e=>e.id===doc.id?{...e,ready:true}:e)}}));
  await page.route('**/data/content/DAY-06.json',r=>r.fulfill({json:doc}));
 }
 await page.goto('/#day-06');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-06');
 await expect(page.getByRole('heading',{name:'関数は値として扱える',exact:true})).toBeVisible();
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await page.evaluate(source=>{const values=[];new Function('console',source)({log:(...args)=>values.push(args)});return values;},code);
  expect(logs,'DAY-06 example '+(i+1)).toEqual(expected[i]);
 }
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 await page.goto('/#day-06/DAY-06-s5');
 await expect(page.getByRole('heading',{name:'クロージャ：呼び出し後も束縛を参照する',exact:true})).toBeFocused();
 if(entry.ready){
  await page.goto('http://127.0.0.1:4174/html5_lv2/#day-06');
  await expect(page.getByRole('heading',{level:1})).toContainText('DAY-06');
  await expect(page.locator('main pre code')).toHaveCount(examples.length);
 }
});

test('DAY-06 actual classic script and module global bindings',async({page})=>{
 await page.goto('about:blank');
 await page.addScriptTag({content:'var day06Global = 1; let day06Lexical = 2; window.day06ClassicResult = [Object.hasOwn(window,"day06Global"), Object.hasOwn(window,"day06Lexical"), day06Lexical];'});
 expect(await page.evaluate(()=>window.day06ClassicResult)).toEqual([true,false,2]);
 await page.addScriptTag({type:'module',content:'var day06ModuleVar = 3; let day06ModuleLet = 4; window.day06ModuleResult = [Object.hasOwn(window,"day06ModuleVar"), Object.hasOwn(window,"day06ModuleLet"), day06ModuleVar, day06ModuleLet];'});
 await expect.poll(()=>page.evaluate(()=>window.day06ModuleResult)).toEqual([false,false,3,4]);
});

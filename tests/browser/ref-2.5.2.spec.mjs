import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-24.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('REF-2.5.2 code, real IndexedDB, cleanup, links and layout',async({page,context})=>{
 await page.goto('/#ref-2.5.2');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.5.2');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 for(const [i,code] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
  const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code);
  expect(logs,'REF-2.5.2 example '+(i+1)).toEqual(expected[i]);
  expect(await isolated.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('day24-')))).toEqual([]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#ref-2.5.2/REF-2.5.2-s3');await expect(page.getByRole('heading',{name:'IDBRequestとIDBTransaction：要求成功と確定を区別する',exact:true})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-24/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.2/}).click();
 await expect(page.locator('a[href="#lab-24"]').first()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.2');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

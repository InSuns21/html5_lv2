import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-34.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('DAY-34 displayed examples, actual CORS and responsive lesson',async({page,context})=>{
 await page.goto('/#day-34');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-34');await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.goto(f.originA);
 try{for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
  expect(logs,'DAY-34 example '+(i+1)).toEqual(expected[i]);
 }}finally{await isolated.close();}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-34/DAY-34-s2');await expect(page.getByRole('heading',{name:'Originと応答の許可を区別する',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-34');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

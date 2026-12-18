import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-30.mjs';
test('DAY-30 emulated geolocation and synthetic sensor events',async({page,context})=>{
 await page.goto('/#day-30');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-30');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 await context.grantPermissions(['geolocation']);
 await context.setGeolocation({latitude:35.5,longitude:139.5,accuracy:12});
 const isolated=await context.newPage();await isolated.goto('/');
 for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  if(i===2)await context.setGeolocation(null);
  const logs=await isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
  expect(logs,'DAY-30 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-30/DAY-30-s2');await expect(page.getByRole('heading',{name:'単発取得と継続監視',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-30');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

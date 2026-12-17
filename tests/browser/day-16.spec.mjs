import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-16.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
async function execute(page,code){await page.evaluate(code=>{window.day16Logs=[];new Function('console',code)({log:v=>window.day16Logs.push(String(v))});},code);}
async function logs(page,i){await expect.poll(()=>page.evaluate(()=>window.day16Logs)).toEqual(expected[i]);}
test('DAY-16 displayed code, task ordering, cloning and target origin',async({page})=>{
 await page.goto('/#day-16');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-16');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries())expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
 for(const i of [0,1,2,3]){await execute(page,examples[i]);await logs(page,i);}
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-16/DAY-16-s3');await expect(page.getByRole('heading',{name:'postMessageの非同期配送',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-16');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-16');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});
test('DAY-16 real cross-origin DOM denial and validated messaging',async({page})=>{
 const f=await startFixtures({portA:0,portB:0});try{await page.goto(f.originA);await execute(page,examples[4]);await logs(page,4);await expect(page.locator('iframe')).toHaveCount(0);}finally{await f.close();}
});

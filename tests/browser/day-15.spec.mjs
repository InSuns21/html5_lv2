import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-15.mjs';
async function execute(page,code){
 await page.evaluate(code=>{window.day15Logs=[];new Function('console',code)({log:v=>window.day15Logs.push(String(v))});},code);
}
async function logs(page,i){await expect.poll(()=>page.evaluate(()=>window.day15Logs)).toEqual(expected[i]);}
test('DAY-15 displayed source, geometry, scrolling, timers and event registration',async({page})=>{
 await page.goto('/#day-15');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-15');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,code] of examples.entries())expect(await page.locator('main pre code').nth(i).textContent()).toBe(code);
 for(const i of [0,1,2,5,6,7]){
  await execute(page,examples[i]);await logs(page,i);
  if(i===6){await page.waitForTimeout(80);await logs(page,i);}
 }
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-15/DAY-15-s2');
 await expect(page.getByRole('heading',{name:'画面・ウィンドウ・ビューポートの座標を分ける',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-15');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-15');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
});
test('DAY-15 real prompt and popup behavior',async({page})=>{
 await page.goto('/#day-15');
 for(const [value,result] of [['3','6'],['','empty'],[null,'cancel']]){
  page.once('dialog',d=>value===null?d.dismiss():d.accept(value));
  await execute(page,examples[3]);
  expect(await page.evaluate(()=>window.day15Logs)).toEqual([result]);
 }
 await page.evaluate(code=>{window.day15Logs=[];const button=document.createElement('button');button.id='day15-test-popup';button.textContent='test popup';button.style.cssText='position:fixed;top:0;left:0;z-index:99999';button.onclick=()=>new Function('console',code)({log:v=>window.day15Logs.push(String(v))});document.body.append(button);},examples[4]);
 await page.locator('#day15-test-popup').click();
 await logs(page,4);
});

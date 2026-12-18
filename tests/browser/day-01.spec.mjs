import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-01.mjs';
test('DAY-01 HTML examples, diagnostic, responsive and public rendering',async({page,context})=>{
 await page.goto('/#day-01');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-01');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 for(const [i,html] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(html);
  const sample=await context.newPage();const logs=[];const errors=[];
  sample.on('console',m=>{if(m.type()==='log')logs.push(m.text());});sample.on('pageerror',e=>errors.push(e.message));
  try{await sample.goto('data:text/html;charset=utf-8,'+encodeURIComponent(html));await expect.poll(()=>logs).toEqual(expected[i]);expect(errors).toEqual([]);
   if(i===2){await sample.getByRole('button',{name:'追加'}).click();await expect(sample.locator('#count')).toHaveText('3');}
  }finally{await sample.close();}
 }
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-01/DAY-01-s6');await expect(page.getByRole('heading',{name:'9分野の診断：まず自力で説明する',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-01');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

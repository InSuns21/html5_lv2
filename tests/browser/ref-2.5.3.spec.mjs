import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-25.mjs';
test('REF-2.5.3 real File API, displayed source, links and layout',async({page,context})=>{
 await page.goto('/#ref-2.5.3');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.5.3');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();await isolated.setContent('<input id="pick" type="file" multiple>');
 const run=source=>isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
 expect(await run(examples[0])).toEqual(['0','none','true','true']);
 await isolated.locator('#pick').setInputFiles([{name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('a')},{name:'b.txt',mimeType:'text/plain',buffer:Buffer.from('b')}]);
 for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  expect(await run(source),'REF-2.5.3 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#ref-2.5.3/REF-2.5.3-s5');await expect(page.getByRole('heading',{name:'readyState・result・errorと終了イベント',exact:true})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-25/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.3/}).click();
 await expect(page.locator('a[href="#lab-25"]').first()).toBeVisible();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.3');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

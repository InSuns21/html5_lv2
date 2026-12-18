import {test,expect} from '@playwright/test';
import {examples,expected} from '../fixtures/day-25.mjs';
test('DAY-25 displayed source executes with FileList, File, Blob and FileReader',async({page,context})=>{
 await page.goto('/#day-25');await expect(page.getByRole('heading',{level:1})).toContainText('DAY-25');
 await expect(page.locator('main pre code')).toHaveCount(examples.length);
 const isolated=await context.newPage();
 await isolated.setContent('<input id="pick" type="file" multiple>');
 const run=source=>isolated.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
 expect(await run(examples[0])).toEqual(['0','none','true','true']);
 await isolated.locator('#pick').setInputFiles([{name:'a.txt',mimeType:'text/plain',buffer:Buffer.from('a')},{name:'b.txt',mimeType:'text/plain',buffer:Buffer.from('b')}]);
 for(const [i,source] of examples.entries()){
  expect(await page.locator('main pre code').nth(i).textContent()).toBe(source);
  expect(await run(source),'DAY-25 example '+(i+1)).toEqual(expected[i]);
 }
 await isolated.close();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('/#day-25/DAY-25-s4');await expect(page.getByRole('heading',{name:'状態とイベントから読み取りの完了を判断する',exact:true})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#day-25');await expect(page.locator('main pre code')).toHaveCount(examples.length);
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.3.3.json',import.meta.url),'utf8'));
const examples=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.3.3 actual animation frame callbacks, code, links and public path',async({page,browser})=>{
 await page.goto('/#ref-2.3.3');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.3.3');
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('main pre code')).toHaveCount(2);
 expect(await page.locator('main pre code').allTextContents()).toEqual(examples);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-21/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.3.3/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.3.3/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.3.3');
 await expect(page.locator('[id="REF-2.3.3-s3"] pre code')).toHaveText(examples[0]);
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 const context=await browser.newContext();
 try{
  const isolated=await context.newPage();
  await isolated.setContent('<title>Animation frame experiment</title>');
  await isolated.bringToFront();
  const logs=await isolated.evaluate(async code=>{
   const logs=[];
   await new Function('console','return '+code)({log:(...args)=>logs.push(args)});
   return logs;
  },examples[0]);
  expect(logs).toEqual([[true],[true],[2,true,true]]);
  const positions=await isolated.evaluate(code=>{
   const logs=[];new Function('console',code)({log:x=>logs.push(x)});return logs;
  },examples[1]);
  expect(positions).toEqual([0,30,60,120,120]);
 }finally{await context.close();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.3.3');
 await expect(page.locator('main pre code')).toHaveCount(2);
});

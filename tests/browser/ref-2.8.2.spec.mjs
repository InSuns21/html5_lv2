import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.2.json',import.meta.url),'utf8'));
const examples=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.8.2 real high resolution clock, source text, reciprocal links and public path',async({page,browser})=>{
 await page.goto('/#ref-2.8.2');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.2');
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('main pre code')).toHaveCount(2);
 expect(await page.locator('main pre code').allTextContents()).toEqual(examples);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-32/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.2/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.2/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.2');
 await expect(page.locator('[id="REF-2.8.2-s3"] pre code')).toHaveText(examples[0]);
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 const context=await browser.newContext();
 try{
  const isolated=await context.newPage();
  await isolated.setContent('<title>High resolution time experiment</title>');
  for(const [i,expected] of [[0,[[500500,'number',true,true]]],[1,[[-169.75],[30.25]]]]){
   const logs=await isolated.evaluate(code=>{
    const logs=[];new Function('console',code)({log:(...args)=>logs.push(args)});return logs;
   },examples[i]);
   expect(logs).toEqual(expected);
  }
  expect(await isolated.evaluate(()=>Number.isFinite(performance.timeOrigin)&&performance.timeOrigin>0)).toBeTruthy();
 }finally{await context.close();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.2');
 await expect(page.locator('main pre code')).toHaveCount(2);
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const examples=['elapsed','alignment'].map(n=>items.find(i=>i.id==='REF-2.8.2-'+n).example.code);
test('REF-2.8.2 real high resolution clock, source text, reciprocal links and public path',async({page,browser})=>{
 await page.goto('/#ref-2.8.2/REF-2.8.2-now');
 await expect(page.locator('[id="REF-2.8.2-now"]').getByRole('heading',{level:3})).toBeFocused();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.2');
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const [i,slug] of ['elapsed','alignment'].entries())await expect(page.locator('[id="REF-2.8.2-'+slug+'"] pre code').last()).toHaveText(examples[i]);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-32/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.2/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.2/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.2');
 await page.goto('/#ref-2.8.2/REF-2.8.2-s3');
 await expect(page.locator('[id="REF-2.8.2-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await expect(page.locator('[id="REF-2.8.2-elapsed"] pre code').last()).toHaveText(examples[0]);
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
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.2/REF-2.8.2-timeOrigin');
 await expect(page.locator('[id="REF-2.8.2-timeOrigin"]').getByRole('heading',{level:3})).toBeFocused();
});

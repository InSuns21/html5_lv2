import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.4.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const examples=['synthetic','update-control'].map(id=>items.find(i=>i.id==='REF-2.8.4-'+id).example.code);
test('REF-2.8.4 real API, source text, links and public subpath',async({page,browser})=>{
 await page.goto('/#ref-2.8.4/REF-2.8.4-hidden');
 await expect(page.locator('[id="REF-2.8.4-hidden"]').getByRole('heading',{level:3})).toBeFocused();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.4');
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('[id="REF-2.8.4-synthetic"] pre code').last()).toHaveText(examples[0]);
 await expect(page.locator('[id="REF-2.8.4-update-control"] pre code').last()).toHaveText(examples[1]);
 await expect(page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-32/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-32/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.4/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.4/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.4');
 await page.goto('/#ref-2.8.4/REF-2.8.4-s3');
 await expect(page.locator('[id="REF-2.8.4-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 const context=await browser.newContext();
 try{
  const isolated=await context.newPage();
  await isolated.setContent('<title>Visibility experiment</title>');
  const result=await isolated.evaluate(code=>{
   const logs=[];
   const before=[document.visibilityState,document.hidden];
   new Function('console',code)({log:(...args)=>logs.push(args)});
   document.dispatchEvent(new Event('visibilitychange'));
   return {before,after:[document.visibilityState,document.hidden],logs};
  },examples[0]);
  expect(['visible','hidden']).toContain(result.before[0]);
  expect(result.before[1]).toBe(result.before[0]==='hidden');
  expect(result.after).toEqual(result.before);
  expect(result.logs).toEqual([result.before,result.before]);
  const cleanup=await isolated.evaluate(code=>{
   const active=new Set();let seq=0;
   const stop=new Function('setInterval','clearInterval',code+'\nreturn stopUpdates;')(()=>{active.add(++seq);return seq},id=>active.delete(id));
   const initial=active.size,hidden=document.hidden;
   document.dispatchEvent(new Event('visibilitychange'));
   const repeated=active.size;
   stop();document.dispatchEvent(new Event('visibilitychange'));
   return {initial,hidden,repeated,final:active.size};
  },examples[1]);
  expect(cleanup.initial).toBe(cleanup.hidden?0:1);
  expect(cleanup.repeated).toBe(cleanup.initial);
  expect(cleanup.final).toBe(0);
 }finally{await context.close();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.4/REF-2.8.4-event');
 await expect(page.locator('[id="REF-2.8.4-event"]').getByRole('heading',{level:3})).toBeFocused();
});

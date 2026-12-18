import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.2.4.json',import.meta.url),'utf8'));
const examples=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.2.4 actual DOM semantics, source text, reciprocal links and public path',async({page,browser})=>{
 await page.goto('/#ref-2.2.4');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.2.4');
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 await expect(page.locator('main pre code')).toHaveCount(3);
 expect(await page.locator('main pre code').allTextContents()).toEqual(examples);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-12/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.4/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.2.4/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.2.4');
 await expect(page.locator('[id="REF-2.2.4-s2"] pre code')).toHaveText(examples[0]);
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 const context=await browser.newContext();
 try{
  const isolated=await context.newPage();
  await isolated.setContent('<title>Selector experiment</title>');
  const expected=[['A','A,B,C',1,2,true],['A!,B','A!,C',true,2],['SyntaxError','対象',true,true,0,'SyntaxError']];
  for(const [i,code] of examples.entries()){
   const logs=await isolated.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(v)});return logs;},code);
   expect(logs).toEqual(expected[i]);
  }
 }finally{await context.close();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.2.4');
 await expect(page.locator('main pre code')).toHaveCount(3);
});

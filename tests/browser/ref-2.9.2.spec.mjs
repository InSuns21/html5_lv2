import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.9.2.json',import.meta.url),'utf8'));
const example=doc.sections.flatMap(s=>s.blocks).find(b=>b.type==='code').code;
test('REF-2.9.2 actual browser values, code text and reciprocal links',async({page,browser})=>{
 await page.goto('/#ref-2.9.2');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.9.2');
 await expect(page.locator('main pre code')).toHaveCount(1);
 expect(await page.locator('main pre code').textContent()).toBe(example);
 await expect(page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-35/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-35/}).click();
 await expect(page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.9.2/})).toBeVisible();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.9.2/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.9.2');
 await expect(page.locator('[id="REF-2.9.2-s4"] pre code')).toHaveText(example);
 await expect(page.locator('main')).toHaveAttribute('aria-busy','false');
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 }
 const ctx=await browser.newContext();
 try{
  await ctx.route('**/*',r=>r.fulfill({contentType:'text/html',body:r.request().url().endsWith('/parent')?'<!doctype html><iframe src="https://lesson.test/child"></iframe>':'<!doctype html><title>Context</title>'}));
  const p=await ctx.newPage();
  const run=target=>target.evaluate(code=>{const logs=[];new Function('console',code)({log:v=>logs.push(v)});return logs;},example);
  for(const [url,secure] of [['http://lesson.test/',false],['https://lesson.test/',true],['http://127.0.0.1:4173/',true]]){
   await p.goto(url);expect(await run(p)).toEqual([secure,secure?'object':'undefined','function']);
  }
  await p.goto('http://lesson.test/parent');
  const child=p.frames().find(f=>f.url()==='https://lesson.test/child');
  expect(child).toBeTruthy();expect(await run(child)).toEqual([false,'undefined','function']);
 }finally{await ctx.close();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.9.2');
 await expect(page.locator('main pre code')).toHaveCount(1);
 await expect(page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-35/})).toBeVisible();
});

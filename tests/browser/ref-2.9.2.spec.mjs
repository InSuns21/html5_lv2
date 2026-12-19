import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.9.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.9.2-'+id).example.code;
test('REF-2.9.2 dictionary deep links, old anchors, navigation and layout',async({page})=>{
 await page.goto('/#ref-2.9.2/REF-2.9.2-secure-context');
 const item=page.locator('[id="REF-2.9.2-secure-context"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.locator('pre code').last()).toHaveText(code('secure-context'));
 await page.goto('/#ref-2.9.2/REF-2.9.2-s4');
 await expect(page.locator('[id="REF-2.9.2-s4"]').getByRole('heading',{level:2})).toBeFocused();
 await expect(page.locator('[id="REF-2.9.2-feature-detection"] pre code').last()).toHaveText(code('feature-detection'));
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-35/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.9.2/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.9.2');
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.9.2/REF-2.9.2-secure-context');
 await expect(page.locator('[id="REF-2.9.2-secure-context"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.9.2 actual browser context and Web Crypto exposure regression',async({browser})=>{
 const ctx=await browser.newContext();
 try{
  await ctx.route('**/*',r=>r.fulfill({contentType:'text/html',body:r.request().url().endsWith('/parent')?'<!doctype html><iframe src="https://lesson.test/child"></iframe>':'<!doctype html><title>Context</title>'}));
  const p=await ctx.newPage();
  const run=async(target,secure)=>{
   for(const [id,expected] of [['feature-detection',[secure,secure?'object':'undefined','function']],['secure-context',[secure]],['subtle',[secure?'object':'undefined']]]){
    const logs=await target.evaluate(source=>{const logs=[];new Function('console',source)({log:v=>logs.push(v)});return logs;},code(id));expect(logs,id).toEqual(expected);
   }
  };
  for(const [url,secure] of [['http://lesson.test/',false],['https://lesson.test/',true],['http://127.0.0.1:4173/',true]]){await p.goto(url);await run(p,secure);}
  await p.goto('http://lesson.test/parent');
  const child=p.frames().find(f=>f.url()==='https://lesson.test/child');
  expect(child).toBeTruthy();await run(child,false);
 }finally{await ctx.close();}
});

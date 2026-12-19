import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startCorsLab} from '../../content/labs/34/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.9.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const get=slug=>items.find(i=>i.id==='REF-2.9.1-'+slug);
test('REF-2.9.1 real dictionary search, keyboard, links, themes and public anchor',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('２.９.１ Access-Control-Allow-Origin');
 const result=page.locator('#results').getByRole('link',{name:'Access-Control-Allow-Origin',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const article=page.locator('[id="REF-2.9.1-allow-origin"]');await expect(article.getByRole('heading',{level:3})).toBeFocused();await expect(article.locator('pre code').first()).toHaveText(get('allow-origin').syntax);
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.9.1');
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-34/}).click();await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.9.1/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.9.1');
 await page.goto('/#ref-2.9.1/REF-2.9.1-s4');await expect(page.locator('[id="REF-2.9.1-s4"]').getByRole('heading',{level:2})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});for(const mode of ['light','dark']){await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode);for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.9.1/REF-2.9.1-expose-headers');await expect(page.locator('[id="REF-2.9.1-expose-headers"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.9.1 actual browser API examples and CORS header contracts',async({page})=>{
 const lab=await startCorsLab({portA:0,portB:0});
 try{
  await page.goto(lab.originA);
  const run=slug=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...v)=>rows.push(v)});return rows;},get(slug).example.code);
  expect(await run('url-origin')).toEqual([['https://app.example.test'],[true],[false],['null']]);
  expect(await run('headers-get')).toEqual([['7'],[null]]);
  expect(await run('credentials')).toEqual([['same-origin'],['include']]);
  expect(await run('xhr-credentials')).toEqual([[true]]);
  lab.clearTrace();
  const preflight=await page.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...v)=>rows.push(v)});return rows;},get('preflight').example.code);
  expect(preflight).toEqual([[200]]);expect(lab.snapshot().map(x=>x.method)).toEqual(['OPTIONS','GET']);
  expect(lab.snapshot()[0]).toMatchObject({origin:lab.originA,requestMethod:'GET',requestHeaders:'x-trace'});
  const call=(path,options={})=>page.evaluate(async ({url,options})=>{try{const r=await fetch(url,options);return [r.type,r.status,r.headers.get('X-Quota')]}catch(e){return [e.name]}},{url:lab.originB+'/api/'+path,options});
  lab.clearTrace();expect(await call('blocked',{headers:{'X-Blocked':'demo'}})).toEqual(['TypeError']);expect(lab.snapshot().map(x=>x.method)).toEqual(['OPTIONS']);
  expect(await call('hidden')).toEqual(['cors',200,null]);expect(await call('exposed')).toEqual(['cors',200,'7']);
  expect(await call('wildcard',{credentials:'include'})).toEqual(['TypeError']);expect(await call('explicit',{credentials:'include'})).toEqual(['cors',200,'7']);
  expect(await call('simple',{mode:'no-cors'})).toEqual(['opaque',0,null]);
 }finally{await lab.close();}
});

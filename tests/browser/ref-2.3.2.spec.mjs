import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.3.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=slug=>items.find(i=>i.id==='REF-2.3.2-'+slug);
test('REF-2.3.2 search, links, keyboard, theme, stable anchors and public path',async({page})=>{
 await page.goto('/#references');
 await page.locator('#catalog-search').fill('２.３.２ createElementNS');
 const result=page.locator('#results').getByRole('link',{name:'Document.createElementNS()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const heading=page.locator('[id="REF-2.3.2-create-element-ns"]').getByRole('heading',{level:3});
 await expect(heading).toBeFocused();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.3.2');
 await expect(page.locator('[id="REF-2.3.2-create-element-ns"]')).toContainText('NamespaceError');
 await expect(page.locator('[id="REF-2.3.2-create-element-ns"] pre code').last()).toHaveText(byId('create-element-ns').example.code);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-21/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.3.2/}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.3.2');
 await page.goto('/#ref-2.3.2/REF-2.3.2-s3');
 await expect(page.locator('[id="REF-2.3.2-s3"]').getByRole('heading',{level:2})).toBeFocused();
 const theme=page.getByRole('button',{name:/テーマ/});
 for(const mode of ['light','dark']){
  await theme.click();await expect(page.locator('html')).toHaveAttribute('data-theme',mode);
  for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 }
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.3.2/REF-2.3.2-bbox');
 await expect(page.locator('[id="REF-2.3.2-bbox"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.3.2 actual SVG dictionary examples and DOM exception regression',async({page})=>{
 await page.goto('about:blank');
 const run=slug=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...args)=>rows.push(args)});return rows;},byId(slug).example.code);
 expect(await run('namespace')).toEqual([[false],[true]]);
 expect(await run('create-element-ns')).toEqual([['http://www.w3.org/2000/svg',false]]);
 expect(await run('set-attribute')).toEqual([[30]]);
 expect(await run('append')).toEqual([[true]]);
 expect(await run('dom-events')).toEqual([[1]]);
 expect(await run('bbox')).toEqual([[20]]);
 expect(await run('client-rect')).toEqual([[40],[20,20]]);
 expect(await run('pixel-update')).toEqual([[255,255],[0,255],[0]]);
 expect(await page.evaluate(()=>{
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),r=document.createElementNS(ns,'rect');
  r.setAttribute('width','20');r.setAttribute('height','15');svg.append(r);document.body.append(svg);r.setAttribute('x','30');
  const result=[svg.querySelector('rect')===r,r.x.baseVal.value,r.getBBox().width];
  for(const args of [[ns,'a b'],[null,'x:rect']]){try{document.createElementNS(...args)}catch(e){result.push(e.name)}}
  svg.remove();return result;
 })).toEqual([true,30,20,'InvalidCharacterError','NamespaceError']);
 expect(await page.locator('svg,canvas').count()).toBe(0);
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.3.2.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.3.2 source, reciprocal links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.3.2');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.3.2');
 await expect(page.locator('main pre code')).toHaveCount(3);expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-21/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.3.2/}).click();await expect(page.locator('main pre code')).toHaveCount(3);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.3.2');await expect(page.locator('main pre code')).toHaveCount(3);
});
test('REF-2.3.2 actual SVG namespace, DOM event, bounds and Canvas pixel update',async({page})=>{
 await page.goto('about:blank');
 const run=code=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...args)=>rows.push(args)});return rows;},code);
 expect(await run(codes[0])).toEqual([[false],[true,true],[30,20],[1]]);
 expect(await run(codes[1])).toEqual([[20,40],[20,20]]);
 expect(await run(codes[2])).toEqual([[255,255],[0,255],[0]]);
 expect(await page.locator('svg,canvas').count()).toBe(0);
});

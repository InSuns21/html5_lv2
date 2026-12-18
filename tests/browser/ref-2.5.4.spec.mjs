import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.5.4.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.5.4 source, reciprocal links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.5.4');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.5.4');
 await expect(page.locator('main pre code')).toHaveCount(4);expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-26/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.4/}).click();await expect(page.locator('main pre code')).toHaveCount(4);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.4');await expect(page.locator('main pre code')).toHaveCount(4);
});
test('REF-2.5.4 actual binary views, endian and revoked Blob URL',async({page})=>{
 await page.goto('about:blank');
 const run=code=>page.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...args)=>rows.push(args.map(String).join(' '))});return rows;},code);
 const expected=[
 ['10,99,30,40,50,60 99,30,40 20,77,40','true false','2 4 2 2','true false','RangeError'],
 ['255,0,2,3,128','0,255,2,4,128','-1,0,2,3,-128'],
 ['4660 13330','18,205,171,0','18,171,205,0','RangeError','undefined'],
 ['2 text/plain BC','true BC','TypeError','BC 65,90,67,68']
 ];
 for(const [i,code] of codes.entries())expect(await run(code)).toEqual(expected[i]);
});

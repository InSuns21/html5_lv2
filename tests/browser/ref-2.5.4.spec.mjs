import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.5.4.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.5.4-'+id).example.code;
const codes=['sharing','integer-conversion','endian-comparison','blob-url'].map(code);
test('REF-2.5.4 source, reciprocal links, responsive layout and public path',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('DataView.getUint16');
 const result=page.locator('#results').getByRole('link',{name:'DataView.getUint16()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.5.4-get-uint16"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.locator('pre code').last()).toHaveText(code('get-uint16'));
 await page.goto('/#ref-2.5.4/REF-2.5.4-s3');await expect(page.locator('[id="REF-2.5.4-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-26/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.4/}).click();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.4/REF-2.5.4-get-uint16');await expect(item.getByRole('heading',{level:3})).toBeFocused();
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
 for(const [i,source] of codes.entries())expect(await run(source)).toEqual(expected[i]);
 const minimal={
 'array-buffer':'8','uint8-array':'4 true','uint16-array':'2 4 2','data-view':'1 4','buffer-length':'8',
 'typed-length':'2','typed-byte-length':'4','typed-byte-offset':'2','typed-bytes-per-element':'2','view-length':'4','view-offset':'1',
 'subarray':'1,9,3 true','slice':'1,2,3 false','set':'0,100,200','is-view':'true false','get-uint16':'4660 13330','set-uint16':'0,205,171,0','get-uint8':'255',
 'blob':'AB','blob-size':'6','blob-type':'text/plain','blob-slice':'BC','blob-array-buffer':'65,66','blob-text':'地図','create-object-url':'true','revoke-object-url':'AB'
 };
 for(const [id,output] of Object.entries(minimal))expect(await run(code(id)),id).toEqual([output]);
});

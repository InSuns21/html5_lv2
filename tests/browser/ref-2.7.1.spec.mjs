import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.7.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.7.1-'+id).example.code;
test('REF-2.7.1 real dictionary search, old anchors, navigation and layout',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('Geolocation.watchPosition');
 const result=page.locator('#results').getByRole('link',{name:'Geolocation.watchPosition()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.7.1-watch-position"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.locator('pre code').last()).toHaveText(code('watch-position'));
 await page.goto('/#ref-2.7.1/REF-2.7.1-s3');
 await expect(page.locator('[id="REF-2.7.1-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-30/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.7.1/}).click();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.7.1/REF-2.7.1-watch-position');
 await expect(page.locator('[id="REF-2.7.1-watch-position"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.7.1 actual Chromium geolocation with fixed data and cleanup',async({context})=>{
 await context.grantPermissions(['geolocation']);await context.setGeolocation({latitude:35.5,longitude:139.5,accuracy:12});
 const isolated=await context.newPage();await isolated.goto('/');
 try{
  const run=source=>isolated.evaluate(async source=>{const rows=[];await new Function('console','return '+source)({log:(...args)=>rows.push(args)});return rows;},source);
  const expected=[['get-current-position',[[true],[35.5,139.5,12]]],['watch-position',[['number'],[35.5]]],['coords',[[35.5]]],['timestamp',[['number']]],['latitude',[[35.5]]],['longitude',[[139.5]]],['accuracy',[[12]]],['altitude',[[null]]],['altitudeAccuracy',[[null]]],['heading',[[null]]],['speed',[[null]]]];
  for(const [id,values] of expected)expect(await run(code(id)),id).toEqual(values);
  for(const [id,values] of [['navigator-geolocation',[['object']]],['clear-watch',[[undefined]]]]){
   const rows=await isolated.evaluate(source=>{const rows=[];new Function('console',source)({log:(...args)=>rows.push(args)});return rows;},code(id));expect(rows,id).toEqual(values);
  }
  await context.setGeolocation(null);
  expect(await run(code('error-code'))).toEqual([[2]]);
  expect(await run(code('error-message'))).toEqual([['string']]);
 }finally{await isolated.close();}
});

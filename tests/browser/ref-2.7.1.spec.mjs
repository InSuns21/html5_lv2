import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.7.1.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.7.1 actual Chromium geolocation with fixed data and rendered source',async({page,context})=>{
 await page.goto('/#ref-2.7.1');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.7.1');
 await expect(page.locator('main pre code')).toHaveCount(codes.length);
 expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 await context.grantPermissions(['geolocation']);
 await context.setGeolocation({latitude:35.5,longitude:139.5,accuracy:12});
 const isolated=await context.newPage();await isolated.goto('/');
 try{
  const expected=[[[true],[35.5,139.5,12]],[['number'],[35.5]],[[2]]];
  for(const [i,code] of codes.entries()){
   if(i===2)await context.setGeolocation(null);
   const logs=await isolated.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...args)=>rows.push(args)});return rows;},code);
   expect(logs).toEqual(expected[i]);
  }
 }finally{await isolated.close();}
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-30/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.7.1/}).click();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.7.1');await expect(page.locator('main pre code')).toHaveCount(codes.length);
});

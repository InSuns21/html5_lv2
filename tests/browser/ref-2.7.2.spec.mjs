import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startDeviceLab} from '../../content/labs/30/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.7.2.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
const run=(page,code)=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...args)=>rows.push(args)});return rows;},code);
test('REF-2.7.2 source, links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.7.2');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.7.2');
 await expect(page.locator('main pre code')).toHaveCount(3);expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-30/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.7.2/}).click();
 await expect(page.locator('main pre code')).toHaveCount(3);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.7.2');await expect(page.locator('main pre code')).toHaveCount(3);
});
test('REF-2.7.2 real constructors and synthetic events, not physical sensors',async({page})=>{
 const lab=await startDeviceLab({port:0});
 try{
  await page.goto(lab.origin);expect(await page.evaluate(()=>isSecureContext)).toBeTruthy();
  expect(await run(page,codes[0])).toEqual([[270],[0],[null],[null],[null]]);
  expect(await run(page,codes[1])).toEqual([[90,0,0,true,false],[null,null,null,false,false]]);
  expect(await run(page,codes[2])).toEqual([[0,null,9.8],[15,20,false]]);
 }finally{await page.goto('about:blank');await lab.close();}
});

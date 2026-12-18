import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startFixtures} from '../../fixtures/server.mjs';
import {expected} from '../fixtures/day-28.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.6.1.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
let fixtures;
test.beforeAll(async()=>{fixtures=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await fixtures?.close();});
test('REF-2.6.1 browser code parity, real local transport and navigation',async({page,context})=>{
 await page.goto('/#ref-2.6.1');
 await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.6.1');
 await expect(page.locator('main pre code')).toHaveCount(codes.length);
 expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 const isolated=await context.newPage();await isolated.goto(fixtures.originA);
 try{
  for(const [i,code] of codes.entries()){
   const logs=await isolated.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...args)=>rows.push(args.map(String).join(' '))});return rows;},code);
   expect(logs).toEqual(expected[i]);
  }
 }finally{await isolated.close();}
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-28/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.6.1/}).click();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.6.1');await expect(page.locator('main pre code')).toHaveCount(codes.length);
});

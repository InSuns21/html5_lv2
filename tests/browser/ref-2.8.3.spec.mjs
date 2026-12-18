import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startOfflineLab} from '../../content/labs/33/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.3.json',import.meta.url),'utf8'));
const codes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.8.3 source, reciprocal links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.8.3');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.3');
 await expect(page.locator('main pre code')).toHaveCount(4);expect(await page.locator('main pre code').allTextContents()).toEqual(codes);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-33/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.3/}).click();await expect(page.locator('main pre code')).toHaveCount(4);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.3');await expect(page.locator('main pre code')).toHaveCount(4);
});
test('REF-2.8.3 fixed historical examples and real browser network results',async({page,context})=>{
 const lab=await startOfflineLab({port:0});
 try{
  await page.goto(lab.origin);
  const run=code=>page.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...args)=>rows.push(args.map(String).join(' '))});return rows;},code);
  expect(await run(codes[0])).toEqual(['start-background-update switch','InvalidStateError detach','start-background-update InvalidStateError','InvalidStateError InvalidStateError']);
  expect(await run(codes[1])).toEqual(['initial first','unchanged keep','update new-ready','missing obsolete','failed failed']);
  expect(await run(codes[2])).toEqual(['boolean possibly-online']);
  expect(await run(codes[3])).toEqual(['true 200 true','true 503 false']);
  await context.setOffline(true);
  await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
  expect(await run(codes[2])).toEqual(['boolean offline']);
  expect(await run(codes[3])).toEqual(['false network-error TypeError','false network-error TypeError']);
  await context.setOffline(false);
  await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(true);
  expect(await run(codes[2])).toEqual(['boolean possibly-online']);
 }finally{await context.setOffline(false);await page.goto('about:blank');await lab.close();}
});

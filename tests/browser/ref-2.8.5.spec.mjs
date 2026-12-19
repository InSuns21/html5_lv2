import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startTimingLab} from '../../content/labs/32/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.8.5.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const slugs=['fixed','navigation-measurement','action-measurement','resource-measurement'];
const codes=slugs.map(name=>items.find(i=>i.id==='REF-2.8.5-'+name).example.code);
const run=(page,code)=>page.evaluate(code=>{const rows=[];new Function('console',code)({log:(...args)=>rows.push(args)});return rows;},code);
test('REF-2.8.5 source, links, responsive layout and public path',async({page})=>{
 await page.goto('/#ref-2.8.5/REF-2.8.5-navigationStart');await expect(page.locator('[id="REF-2.8.5-navigationStart"]').getByRole('heading',{level:3})).toBeFocused();await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.8.5');
 for(const [i,slug] of slugs.entries())await expect(page.locator('[id="REF-2.8.5-'+slug+'"] pre code').last()).toHaveText(codes[i]);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-32/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.8.5/}).click();await page.goto('/#ref-2.8.5/REF-2.8.5-s3');await expect(page.locator('[id="REF-2.8.5-s3"]').getByRole('heading',{level:2})).toBeFocused();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.8.5/REF-2.8.5-loadEventEnd');await expect(page.locator('[id="REF-2.8.5-loadEventEnd"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.8.5 actual navigation, trusted click, resource and fixed values',async({page})=>{
 const lab=await startTimingLab({port:0});
 try{
  await page.goto(lab.origin,{waitUntil:'load'});await page.waitForFunction(()=>performance.getEntriesByType('navigation')[0]?.loadEventEnd>0);
  expect(await run(page,codes[0])).toEqual([[15],[35,25],[80,40],[5,304]]);
  const n=await run(page,codes[1]);expect(n.slice(0,2)).toEqual([['navigation',0],[true,true]]);expect([true,'unavailable']).toContain(n[2][0]);
  await page.evaluate(code=>{window.refLogs=[];new Function('console',code)({log:(...a)=>window.refLogs.push(a)});},codes[2]);await page.locator('#measure').click();expect(await page.evaluate(()=>window.refLogs)).toEqual([[true,true,true]]);
  await page.locator('#load-image').click();await expect(page.locator('#image-state')).toHaveText('計測完了');
  expect(await run(page,codes[3])).toEqual([['resource','img',80],[true,true]]);
 }finally{await page.goto('about:blank');await lab.close();}
});

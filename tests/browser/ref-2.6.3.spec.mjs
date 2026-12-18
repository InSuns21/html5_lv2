import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startSseLab} from '../../content/labs/29/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.6.3.json',import.meta.url),'utf8'));
const code=doc.sections.flatMap(s=>s.blocks).find(b=>b.type==='code').code;
test('REF-2.6.3 source, reciprocal links, viewport and public path',async({page})=>{
 await page.goto('/#ref-2.6.3');await expect(page.getByRole('heading',{level:1})).toContainText('REF-2.6.3');
 await expect(page.locator('main pre code')).toHaveCount(1);expect(await page.locator('main pre code').textContent()).toEqual(code);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-29/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.6.3/}).click();
 await expect(page.locator('main pre code')).toHaveCount(1);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.6.3');await expect(page.locator('main pre code')).toHaveCount(1);
});
test('REF-2.6.3 displayed source actually receives SSE',async({page})=>{
 const lab=await startSseLab({port:0});
 try{
  await page.goto(lab.origin);
  const logs=await page.evaluate(code=>new Promise((resolve,reject)=>{
   const rows=[];const timer=setTimeout(()=>reject(new Error('SSE timeout')),8000);
   new Function('console',code)({log:(...args)=>{rows.push(args);if(args[0]==='closed'){clearTimeout(timer);resolve(rows);}}});
  }),code);
  expect(logs).toEqual([['start',0],['open',1],['message','7','地図\n更新'],['progress','7','42'],['message','','reset'],['error',0],['closed',2]]);
 }finally{await page.goto('about:blank');await lab.close();}
});

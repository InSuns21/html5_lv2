import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startSseLab} from '../../content/labs/29/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.6.3.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=id=>items.find(i=>i.id==='REF-2.6.3-'+id);
const code="(() => {\n  const source = new EventSource('/format');\n  console.log('start', source.readyState);\n  source.onopen = () => console.log('open', source.readyState);\n  const receive = e => console.log(e.type, e.lastEventId, e.data);\n  source.onmessage = receive;\n  source.addEventListener('progress', receive);\n  source.onerror = () => {\n    console.log('error', source.readyState);\n    source.close();\n    console.log('closed', source.readyState);\n  };\n})();";
test('REF-2.6.3 dictionary, reciprocal links, viewport and public path',async({page})=>{
 await page.goto('/#ref-2.6.3/REF-2.6.3-constructor');
 const anchor=page.locator('[id="REF-2.6.3-constructor"]');
 await expect(anchor.getByRole('heading',{level:3})).toBeFocused();
 await expect(anchor.locator('pre code').last()).toHaveText(byId('constructor').example.code);
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-29/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.6.3/}).click();
 await expect(page.locator('a[href="#lab-29"]').first()).toBeVisible();
 for(const colorScheme of ['light','dark']){await page.emulateMedia({colorScheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('/#ref-2.6.3/REF-2.6.3-s3');await expect(page.locator('[id="REF-2.6.3-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.6.3/REF-2.6.3-message');await expect(page.locator('[id="REF-2.6.3-message"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.6.3 actual dictionary examples and legacy SSE regression',async({page})=>{
 const lab=await startSseLab({port:0});
 try{
  await page.goto(lab.origin);
  for(const [id,expected] of [['constructor',[0]],['url',['/format']],['credentials',[false]],['ready-state',[0,2]],['connecting',[0]],['open-constant',[1]],['closed',[2]],['close',[2]]]){
   const logs=await page.evaluate(code=>{const rows=[];new Function('console',code)({log:v=>rows.push(v)});return rows;},byId(id).example.code);
   expect(logs,id).toEqual(expected);
  }
  for(const [id,expected] of [['message-data','地図\n更新'],['last-event-id-property','7'],['origin',lab.origin],['named-event','42']]){
   const value=await page.evaluate(code=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('SSE example timeout')),8000);new Function('console',code)({log:v=>{clearTimeout(timer);resolve(v);}});}),byId(id).example.code);
   expect(value,id).toEqual(expected);
  }
  const logs=await page.evaluate(code=>new Promise((resolve,reject)=>{
   const rows=[];const timer=setTimeout(()=>reject(new Error('SSE timeout')),8000);
   new Function('console',code)({log:(...args)=>{rows.push(args);if(args[0]==='closed'){clearTimeout(timer);resolve(rows);}}});
  }),code);
  expect(logs).toEqual([['start',0],['open',1],['message','7','地図\n更新'],['progress','7','42'],['message','','reset'],['error',0],['closed',2]]);
 }finally{await page.goto('about:blank');await lab.close();}
});

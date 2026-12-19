import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startFixtures} from '../../fixtures/server.mjs';
import {examples,expected} from '../fixtures/day-28.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.6.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.6.1-'+id).example.code;
let fixtures;
test.beforeAll(async()=>{fixtures=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await fixtures?.close();});
test('REF-2.6.1 dictionary deep links, old anchors, navigation and layout',async({page})=>{
 await page.goto('/#ref-2.6.1/REF-2.6.1-send');
 const item=page.locator('[id="REF-2.6.1-send"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 await expect(item.getByText('InvalidStateError',{exact:false})).toBeVisible();
 await expect(item.locator('pre code').last()).toHaveText(code('send'));
 await page.goto('/#ref-2.6.1/REF-2.6.1-s3');
 await expect(page.locator('[id="REF-2.6.1-s3"]').getByRole('heading',{level:2})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-28/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.6.1/}).click();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.6.1/REF-2.6.1-send');
 await expect(page.locator('[id="REF-2.6.1-send"]').getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.6.1 real dictionary examples and existing transport regression',async({context})=>{
 const isolated=await context.newPage();await isolated.goto(fixtures.originA);
 try{
 const snippets=[['constructor',[0]],['url',[true]],['ready-state',[0,1]],['constant-connecting',[0]],['constant-open',[1]],['constant-closing',[2]],['constant-closed',[3]],['protocol',['']],['open-event',[1]],['message-event',['地図']],['error-event',['error']],['close-event',[1000,'done',true]],['send',['undefined']],['buffered-amount',[6]],['binary-type',[true]],['data',['地図']],['close',['InvalidAccessError']],['code',[1000]],['reason',['done']],['was-clean',[true]]];
 for(const [id,values] of snippets){
 const result=await isolated.evaluate(async ({source,count})=>{
  const rows=[];
  await new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(new Error('snippet timeout')),5000);
   const output={log:(...args)=>{rows.push(...args.map(v=>v===undefined?'undefined':v));if(rows.length>=count){clearTimeout(timeout);resolve();}}};
   try{new Function('console',source)(output);}catch(e){clearTimeout(timeout);reject(e);}
  });
  return rows;
 },{source:code(id),count:values.length});
 expect(result,id).toEqual(values);
 }
 for(const [i,source] of examples.entries()){
 const logs=await isolated.evaluate(async code=>{const rows=[];await new Function('console','return '+code)({log:(...args)=>rows.push(args.map(String).join(' '))});return rows;},source);
 expect(logs).toEqual(expected[i]);
 }
 }finally{await isolated.close();}
});

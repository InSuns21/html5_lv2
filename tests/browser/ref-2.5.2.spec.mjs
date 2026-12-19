import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {examples,expected} from '../fixtures/day-24.mjs';
import {startFixtures} from '../../fixtures/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.5.2.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.5.2-'+id).example.code;
let f;
test.beforeAll(async()=>{f=await startFixtures({portA:0,portB:0});});
test.afterAll(async()=>{await f?.close();});
test('REF-2.5.2 search, source, keyboard, old anchor, links and layout',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('IDBFactory.open');
 const result=page.locator('#results').getByRole('link',{name:'IDBFactory.open()',exact:true});
 await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.5.2-open"]');
 await expect(item.getByRole('heading',{level:3})).toBeFocused();
 expect(await item.locator('pre code').last().textContent()).toBe(code('open'));
 await page.goto('/#ref-2.5.2/REF-2.5.2-s3');await expect(page.getByRole('heading',{name:'IDBRequestとIDBTransaction：要求成功と確定を区別する',exact:true})).toBeFocused();
 await page.getByRole('navigation',{name:'関連講義'}).getByRole('link',{name:/DAY-24/}).click();
 await page.getByRole('navigation',{name:'関連API・用語'}).getByRole('link',{name:/REF-2.5.2/}).click();
 await expect(page.locator('a[href="#lab-24"]').first()).toBeVisible();
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.5.2/REF-2.5.2-open');await expect(item.getByRole('heading',{level:3})).toBeFocused();
});
test('REF-2.5.2 original real IndexedDB regressions and cleanup',async({page})=>{
 await page.goto(f.originA);
 for(const [i,source] of examples.entries()){
  const logs=await page.evaluate(async code=>{const logs=[];await new Function('console','return '+code)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},source);
  expect(logs,'original '+(i+1)).toEqual(expected[i]);
  expect(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('day24-')))).toEqual([]);
 }
});
test('REF-2.5.2 displayed minimal snippets execute on isolated test origin',async({page})=>{
 await page.goto(f.originA);
 const observed=await page.evaluate(async codes=>{
  const name='ref-idb-'+crypto.randomUUID(), out={};let db;
  const wait=q=>new Promise((resolve,reject)=>{q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});
  // Compile only the displayed snippets under test, before the first await in
  // Playwright's evaluation. Do not change the fixture or production CSP.
  const ids=['indexeddb-global','database-name','database-version','database-store-names','transaction','add','put','get','delete-record','clear','store-key-path','store-auto-increment','tx-mode','tx-object-store','tx-abort','close'];
  const compiled=Object.fromEntries(ids.map(id=>[id,new Function('console','db','tx','store',codes[id])]));
  const run=(id,{db,tx,store}={})=>{const logs=[];out[id]=logs;compiled[id]({log:(...a)=>logs.push(a.map(String).join(' '))},db,tx,store);};
  try{
   const open=indexedDB.open(name,1);open.onupgradeneeded=()=>open.result.createObjectStore('notes');db=await wait(open);
   for(const id of ['indexeddb-global','database-name','database-version','database-store-names','transaction'])run(id,{db});
   const exec=async(id,mode)=>{const tx=db.transaction('notes',mode),store=tx.objectStore('notes');const end=new Promise((res,rej)=>{tx.oncomplete=res;tx.onabort=()=>rej(tx.error);});run(id,{db,tx,store});await end;};
   for(const id of ['add','put','delete-record','clear']){if(id==='delete-record'){await exec('get','readonly');}await exec(id,'readwrite');}
   for(const id of ['store-key-path','store-auto-increment','tx-mode','tx-object-store'])await exec(id,'readonly');
   const tx=db.transaction('notes','readwrite');const end=new Promise(res=>tx.addEventListener('abort',res,{once:true}));run('tx-abort',{tx});await end;
   run('close',{db});db=null;
  }finally{db?.close();await wait(indexedDB.deleteDatabase(name));}
  return {out,name};
 },Object.fromEntries(items.filter(i=>i.example).map(i=>[i.id.replace('REF-2.5.2-',''),i.example.code])));
 expect(observed.out).toMatchObject({'indexeddb-global':['function'],'database-name':[observed.name],'database-version':['1'],'database-store-names':['notes'],'transaction':['readonly'],'add':['1'],'put':['1'],'get':['B'],'delete-record':['undefined'],'clear':['undefined'],'store-key-path':['null'],'store-auto-increment':['false'],'tx-mode':['readonly'],'tx-object-store':['notes'],'tx-abort':['abort'],'close':[]});
 expect(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('ref-idb-')))).toEqual([]);
});

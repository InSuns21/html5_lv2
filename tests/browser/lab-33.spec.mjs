import {test,expect} from '@playwright/test';
import {startOfflineLab} from '../../content/labs/33/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/33/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startOfflineLab({port:0});});
test.afterAll(async()=>{await lab?.close();});
async function run(page,name,state='完了'){await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('#state')).toHaveText(state);if(state==='完了')return JSON.parse(await page.locator('#output').textContent());}
test('LAB-33 legacy specification model, not AppCache execution',async({page})=>{
 await page.goto(lab.origin);await expect(page.locator('#legacy-support')).toHaveText('false');
 for(const key of ['initial','unchanged','update','resourceError','obsolete','initialError']){
  await page.locator('#scenario').selectOption(key);await page.getByRole('button',{name:'状態とイベントを読む'}).click();
  expect(JSON.parse(await page.locator('#legacy-output').textContent())).toEqual(doc.examples[0].expected[key]);
 }
 await page.getByRole('button',{name:'操作の結果を読む'}).click();expect(JSON.parse(await page.locator('#action-output').textContent())).toEqual({swap:'switch',update:'start-background-update'});
 await page.locator('#obsolete').check();await page.getByRole('button',{name:'操作の結果を読む'}).click();expect(JSON.parse(await page.locator('#action-output').textContent())).toEqual({swap:'detach',update:'InvalidStateError'});
 await page.locator('#associated').uncheck();await page.getByRole('button',{name:'操作の結果を読む'}).click();expect(JSON.parse(await page.locator('#action-output').textContent())).toEqual({swap:'InvalidStateError',update:'InvalidStateError'});
});
test('LAB-33 real HTTP, emulated offline events, Cache API, reset',async({page,context})=>{
 await page.goto(lab.origin);await expect(page.locator('#online')).toHaveText('true');const e=doc.examples[1].expected;
 await run(page,'初期化','未実行');expect(await run(page,'HTTP 200を取得')).toEqual(e.ok);expect(await run(page,'HTTP 503を取得')).toEqual(e.unavailable);
 expect(await run(page,'固定応答を保存')).toEqual(e.stored);
 try{
  await context.setOffline(true);await expect(page.locator('#online')).toHaveText('false');
  await expect(page.locator('#events')).toContainText('"type": "offline"');expect(JSON.parse(await page.locator('#events').textContent()).at(-1)).toEqual({type:'offline',onLine:false,trusted:true});
  expect(await run(page,'HTTP 200を取得')).toEqual(e.offline);expect(await run(page,'保存済み応答を読む')).toEqual(e.offlineCache);
 }finally{await context.setOffline(false);}
 await expect(page.locator('#online')).toHaveText('true');await expect(page.locator('#events')).toContainText('"type": "online"');
 expect(await run(page,'HTTP 200を取得')).toEqual(e.ok);await run(page,'初期化','未実行');expect(await run(page,'保存済み応答を読む')).toEqual(e.cleared);
 await run(page,'初期化','未実行');expect(await page.evaluate(()=>caches.keys())).not.toContain('html5lv2-lab33-demo-v1');
 expect(await page.evaluate(async()=> (await navigator.serviceWorker.getRegistrations()).length)).toBe(0);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-33 public and preview reading boundary',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-33','http://127.0.0.1:4174/html5_lv2/#lab-33']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-33');
  await expect(page.locator('#LAB-33-legacy')).toContainText('旧仕様');await expect(page.locator('#LAB-33-online-cache')).toContainText('4197');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-33.json');expect(await response.json()).toEqual({id:'LAB-33',examples:{}});
 await page.goto('/#day-33/DAY-33-s3');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-33');
});

import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startIndexedDBLab} from '../../content/labs/24/server.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/24/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startIndexedDBLab({port:0});});
test.afterAll(async()=>{await lab?.close();});
async function run(page,button,expected){
 await page.getByRole('button',{name:button,exact:true}).click();
 await expect(page.getByRole('status')).toHaveText('完了');
 expect((await page.getByRole('log').textContent()).trim().split('\n')).toEqual(expected);
 expect(await page.evaluate(async()=> (await indexedDB.databases()).filter(d=>d.name.startsWith('html5lv2-lab24-')))).toEqual([]);
}
test('LAB-24 actual transaction rollback and error recovery',async({page})=>{
 await page.goto(lab.origin);const e=doc.examples[0].expected;
 await run(page,'実験1を実行',e.logLines);
 await page.getByLabel('重複キーのエラー処理').selectOption('recover');await run(page,'実験1を実行',e.alternatives.recover);
 await page.getByRole('button',{name:'ログ消去'}).click();await expect(page.getByRole('log')).toBeEmpty();
 await page.getByLabel('重複キーのエラー処理').selectOption('abort');await run(page,'実験1を実行',e.logLines);
});
test('LAB-24 actual versionchange, blocked, cleanup and isolation',async({page})=>{
 await page.goto(lab.origin);const e=doc.examples[1].expected;
 await page.evaluate(async()=>{await new Promise((resolve,reject)=>{const q=indexedDB.open('unrelated',1);q.onsuccess=()=>{q.result.close();resolve();};q.onerror=()=>reject(q.error);});});
 await run(page,'実験2を実行',e.logLines);
 await page.getByLabel('旧接続の閉じ方').selectOption('block');await run(page,'実験2を実行',e.alternatives.blocked);
 expect(await page.evaluate(async()=> (await indexedDB.databases()).map(d=>d.name))).toEqual(['unrelated']);
 await page.evaluate(()=>new Promise(resolve=>indexedDB.deleteDatabase('unrelated').onsuccess=resolve));
});
test('LAB-24 local-only instructions and public artifact boundary',async({page})=>{
 for(const base of ['/#lab-24','http://127.0.0.1:4174/html5_lv2/#lab-24']){
  await page.goto(base);
  await expect(page.getByRole('heading',{level:1})).toContainText('LAB-24');
  for(const e of doc.examples)await expect(page.locator('#'+e.id)).toContainText('4184');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
  for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-24.json');
 expect(await response.json()).toEqual({id:'LAB-24',examples:{}});
});

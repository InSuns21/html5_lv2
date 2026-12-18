import {test,expect} from '@playwright/test';
import {startSocketLab} from '../../content/labs/28/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/28/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startSocketLab({port:0});});
test.afterAll(async()=>{await lab?.close();});
async function run(page,name,expected){
 await page.getByRole('button',{name,exact:true}).click();
 await expect(page.locator('#state')).toHaveText('完了');expect((await page.locator('#output').textContent()).split('\n')).toEqual(expected);
}
test('LAB-28 actual WebSocket lifecycle and rejected handshake',async({page})=>{
 await page.goto(lab.origin);await run(page,'接続・送信・終了',doc.examples[0].expected.lifecycle);await run(page,'接続拒否',doc.examples[0].expected.rejected);
});
test('LAB-28 real binary, invalid close and reset',async({page})=>{
 await page.goto(lab.origin);await run(page,'バイナリ受信',doc.examples[1].expected.binary);await run(page,'不正な切断引数',doc.examples[1].expected.invalid);
 await page.evaluate(()=>{document.querySelector('[data-action="lifecycle"]').click();document.querySelector('#reset').click();});
 await expect(page.locator('#state')).toHaveText('未実行');await expect(page.locator('#output')).toBeEmpty();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await run(page,'接続・送信・終了',doc.examples[0].expected.lifecycle);
});
test('LAB-28 public boundary and lesson link',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-28','http://127.0.0.1:4174/html5_lv2/#lab-28']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-28');
  await expect(page.locator('#LAB-28-lifecycle')).toContainText('4192');await expect(page.locator('#LAB-28-binary')).toContainText('Blob');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 expect(await (await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-28.json')).json()).toEqual({id:'LAB-28',examples:{}});
 await page.goto('/#day-28/DAY-28-s2');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-28');
});

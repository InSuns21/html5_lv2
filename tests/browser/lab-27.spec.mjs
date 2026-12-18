import {test,expect} from '@playwright/test';
import {startXhrLab} from '../../content/labs/27/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/27/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startXhrLab({portA:0,portB:0});});
test.afterAll(async()=>{await lab?.close();});
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
async function run(p,name){
 await click(p,name);await expect(p.locator('#state')).toHaveText('完了');
 return JSON.parse(await p.locator('#output').textContent());
}
test('LAB-27 real XHR lifecycle and Fetch status',async({page})=>{
 await page.goto(lab.originA);
 const expected=doc.examples[0].expected;
 expect(await run(page,'JSON取得')).toMatchObject(expected.json);
 expect((await run(page,'バイナリ取得')).response).toEqual(expected.binary);
 expect(await run(page,'HTTP 404')).toMatchObject(expected.http404);
 expect(await run(page,'タイムアウト')).toMatchObject(expected.timeout);
 await expect(page.locator('#events')).toContainText('timeout\nloadend');
 expect(await run(page,'中断')).toMatchObject(expected.abort);
 await expect(page.locator('#events')).toContainText('abort\nloadend');
 expect(await run(page,'Fetch 404')).toEqual(expected.fetch404);
});
test('LAB-27 actual upload and CORS, reset and responsive width',async({page})=>{
 await page.goto(lab.originA);
 const expected=doc.examples[1].expected;
 const upload=await run(page,'アップロード');expect(upload).toMatchObject(expected.upload);
 expect(upload.download).toEqual({loaded:14,total:14,lengthComputable:true});
 await expect(page.locator('#events')).toContainText('upload load');
 expect(await run(page,'CORS許可')).toMatchObject(expected.allow);
 expect(await run(page,'CORS拒否')).toMatchObject(expected.deny);
 await page.evaluate(()=>{document.querySelector('[data-action="timeout"]').click();document.querySelector('#reset').click();});
 await expect(page.locator('#state')).toHaveText('未実行');await expect(page.locator('#output')).toBeEmpty();await expect(page.locator('#events')).toBeEmpty();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 expect(await run(page,'JSON取得')).toMatchObject(doc.examples[0].expected.json);
});
test('LAB-27 local instructions and public artifact boundary',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-27','http://127.0.0.1:4174/html5_lv2/#lab-27']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-27');
  await expect(page.locator('#LAB-27-lifecycle')).toContainText('4190');
  await expect(page.locator('#LAB-27-progress-cors')).toContainText('4096');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-27.json');
 expect(await response.json()).toEqual({id:'LAB-27',examples:{}});
 await page.goto('/#day-27/DAY-27-s4');
 await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-27');
});

import {test,expect} from '@playwright/test';
import {startSseLab} from '../../content/labs/29/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/29/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startSseLab({port:0});});
test.afterAll(async()=>{await lab?.close();});
async function run(page,name,expected){
 await page.getByRole('button',{name,exact:true}).click();
 await expect(page.locator('#state')).toHaveText('完了',{timeout:10000});expect((await page.locator('#output').textContent()).split('\n')).toEqual(expected);
}
test('LAB-29 actual SSE format and XHR raw response',async({page})=>{
 await page.goto(lab.origin);await run(page,'イベント形式',doc.examples[0].expected.format);await run(page,'XHRで同じ応答を読む',doc.examples[0].expected.xhr);
});
test('LAB-29 automatic resume, Last-Event-ID, 204, MIME and reset',async({page})=>{
 await page.goto(lab.origin);
 const headers=[];page.on('request',req=>{if(req.url()===lab.origin+'/resume')headers.push(req.headers()['last-event-id']??'');});
 await run(page,'再接続と204停止',doc.examples[1].expected.resume);expect(headers).toEqual(['','1','2']);
 await run(page,'MIME型不一致',doc.examples[1].expected.invalid);
 await page.evaluate(()=>{document.querySelector('[data-action="resume"]').click();document.querySelector('#reset').click();});
 await expect(page.locator('#state')).toHaveText('未実行');await expect(page.locator('#output')).toBeEmpty();
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await run(page,'イベント形式',doc.examples[0].expected.format);
});
test('LAB-29 public boundary and lesson link',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-29','http://127.0.0.1:4174/html5_lv2/#lab-29']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-29');
  await expect(page.locator('#LAB-29-format')).toContainText('4193');await expect(page.locator('#LAB-29-resume')).toContainText('Last-Event-ID');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 expect(await (await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-29.json')).json()).toEqual({id:'LAB-29',examples:{}});
 await page.goto('/#day-29/DAY-29-s2');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-29');
});

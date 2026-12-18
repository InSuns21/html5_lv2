import {test,expect} from '@playwright/test';
import {startCorsLab} from '../../content/labs/34/server.mjs';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/34/index.json',import.meta.url),'utf8'));
let lab;
test.beforeAll(async()=>{lab=await startCorsLab({portA:0,portB:0});});
test.afterAll(async()=>{await lab?.close();});
async function run(page,name){
 await page.getByRole('button',{name,exact:true}).click();await expect(page.locator('#state')).toHaveText('完了');return JSON.parse(await page.locator('#output').textContent());
}
test('LAB-34 real preflight accepted and rejected before main request',async({page})=>{
 await page.goto(lab.originA);const expected=doc.examples[0].expected;
 lab.clearTrace();expect(await run(page,'通常のGET')).toEqual(expected.simple);expect(lab.snapshot().map(x=>x.method)).toEqual(expected.methods.simple);
 lab.clearTrace();expect(await run(page,'プリフライト許可')).toEqual(expected.preflight);
 expect(lab.snapshot().map(x=>x.method)).toEqual(expected.methods.preflight);
 expect(lab.snapshot()[0]).toMatchObject({origin:lab.originA,requestMethod:'GET',requestHeaders:'x-trace'});
 expect(lab.snapshot()[1].hasTrace).toBe(true);
 lab.clearTrace();expect(await run(page,'プリフライト拒否')).toEqual(expected.blocked);expect(lab.snapshot().map(x=>x.method)).toEqual(expected.methods.blocked);
 expect(lab.snapshot()[0]).toMatchObject({requestMethod:'GET',requestHeaders:'x-blocked'});
});
test('LAB-34 actual header exposure and credentials modes',async({page})=>{
 await page.goto(lab.originA);const e=doc.examples[1].expected;
 for(const [name,key] of [['ヘッダー公開','exposed'],['ヘッダー非公開','hidden'],['認証情報なし・ワイルドカード','omit'],['include・ワイルドカード','wildcard'],['include・明示オリジン','explicit'],['include・認証情報許可なし','noCredentials']])expect(await run(page,name),key).toEqual(e[key]);
 await page.evaluate(()=>{document.querySelector('[data-action="simple"]').click();document.querySelector('#reset').click();});
 await expect(page.locator('#state')).toHaveText('未実行');await expect(page.locator('#output')).toBeEmpty();
 expect(await run(page,'通常のGET')).toEqual(doc.examples[0].expected.simple);
 for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
});
test('LAB-34 local instructions, links and public read-only boundary',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();
 if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-34','http://127.0.0.1:4174/html5_lv2/#lab-34']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-34');
  await expect(page.locator('#LAB-34-preflight')).toContainText('4240');
  await expect(page.locator('#LAB-34-expose')).toContainText('include');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-34.json');expect(await response.json()).toEqual({id:'LAB-34',examples:{}});
 await page.goto('/#day-34/DAY-34-s3');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-34');
});

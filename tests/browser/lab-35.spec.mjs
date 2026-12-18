import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {startSecurityLab} from '../../content/labs/35/server.mjs';
import {observeContexts} from '../../content/labs/35/browser-demo.mjs';
const doc=JSON.parse(readFileSync(new URL('../../content/labs/35/index.json',import.meta.url),'utf8'));
test('LAB-35 actual loopback UI and reset',async({page})=>{
 const lab=await startSecurityLab({httpPort:0,httpsPort:0});try{
  await page.goto(lab.httpOrigin);await page.getByRole('button',{name:'実際の状態を確認'}).click();await expect(page.locator('#state')).toHaveText('完了');expect(JSON.parse(await page.locator('#output').textContent())).toEqual(doc.examples[0].expected.loopback);
  await page.getByRole('button',{name:'初期化'}).click();await expect(page.locator('#state')).toHaveText('未実行');await expect(page.locator('#output')).toBeEmpty();
  for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 }finally{await lab.close();}
});
test('LAB-35 browser secure contexts, mixed content and synthetic permission',async({browser})=>{
 const {reason,...expected}=doc.examples[1].expected;expect(await observeContexts(browser)).toEqual(expected);
});
test('LAB-35 instructions and public read-only boundary',async({page})=>{
 const catalog=await (await page.request.get('/data/catalog.json')).json();if(!catalog.entries.find(e=>e.id===doc.id).ready)return;
 for(const url of ['/#lab-35','http://127.0.0.1:4174/html5_lv2/#lab-35']){
  await page.goto(url);await expect(page.getByRole('heading',{level:1})).toContainText('LAB-35');await expect(page.locator('#LAB-35-tls')).toContainText('4250');await expect(page.locator('#LAB-35-context')).toContainText('browser-demo.mjs');await expect(page.locator('main iframe,main textarea')).toHaveCount(0);await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-35.json');expect(await response.json()).toEqual({id:'LAB-35',examples:{}});
 await page.goto('/#day-35');await page.getByRole('link',{name:'関連するコード実験',exact:true}).first().click();await expect(page.getByRole('heading',{level:1})).toContainText('LAB-35');
});

import {test,expect} from '@playwright/test';
import {startStorageLab} from '../../content/labs/23/server.mjs';
let lab;
test.beforeAll(async()=>{lab=await startStorageLab({portA:0,portB:0});});
test.afterAll(async()=>{await lab?.close();});
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click();
const state=async p=>JSON.parse(await p.locator('#state').textContent());
const events=async p=>(await p.locator('#events').textContent()).trim().split('\n').filter(Boolean).map(JSON.parse);
test('LAB-23 actual CRUD and storage lifetime',async({context})=>{
 const a=await context.newPage(),b=await context.newPage(),other=await context.newPage();
 await a.goto(lab.originA);await b.goto(lab.originA);await other.goto(lab.originB);
 await click(a,'全消去');await click(a,'数値保存');
 expect(await state(a)).toEqual({length:1,keys:['lab23:value'],value:'7',json:null,valueType:'string'});
 await click(a,'JSON保存');
 expect(await state(a)).toEqual({length:2,keys:['lab23:json','lab23:value'],value:'7',json:'{"name":"A","score":3}',valueType:'string'});
 await click(b,'状態取得');expect((await state(b)).value).toBe('7');
 await click(other,'状態取得');expect((await state(other)).value).toBeNull();
 await click(a,'更新');expect((await state(a)).value).toBe('8');
 await click(a,'削除');expect(await state(a)).toEqual({length:1,keys:['lab23:json'],value:null,json:'{"name":"A","score":3}',valueType:'null'});
 await a.getByLabel('保存領域').selectOption('sessionStorage');await click(a,'数値保存');
 await a.reload();await a.getByLabel('保存領域').selectOption('sessionStorage');expect((await state(a)).value).toBe('7');
 await b.getByLabel('保存領域').selectOption('sessionStorage');expect((await state(b)).value).toBeNull();
 await click(a,'全消去');expect((await state(a)).length).toBe(0);
 await a.getByLabel('保存領域').selectOption('localStorage');await click(a,'全消去');
 await expect.poll(()=>b.evaluate(()=>localStorage.length)).toBe(0);
});
test('LAB-23 real storage event payloads and no-op boundaries',async({context})=>{
 const a=await context.newPage(),b=await context.newPage(),other=await context.newPage();
 await a.goto(lab.originA);await b.goto(lab.originA);await other.goto(lab.originB);
 const frame=a.frameLocator('iframe');
 await expect(frame.locator('#state')).not.toBeEmpty();
 for(const name of ['数値保存','同値設定','更新','削除','削除','数値保存','全消去','全消去'])await click(a,name);
 const rows=[
 ['lab23:value',null,'7'],['lab23:value','7','8'],['lab23:value','8',null],['lab23:value',null,'7'],[null,null,null]
 ].map(([key,oldValue,newValue])=>({key,oldValue,newValue,url:lab.originA+'/',area:'localStorage'}));
 // Subsequent real update is a sentinel after the no-op operations.
 await click(a,'数値保存');rows.push({key:'lab23:value',oldValue:null,newValue:'7',url:lab.originA+'/',area:'localStorage'});
 await expect.poll(()=>events(b)).toEqual(rows);
 await expect.poll(()=>events(frame)).toEqual(rows);
 expect(await events(a)).toEqual([]);expect(await events(other)).toEqual([]);
 await a.getByLabel('保存領域').selectOption('sessionStorage');await click(a,'数値保存');
 await expect.poll(()=>events(frame)).toEqual([...rows,{key:'lab23:value',oldValue:null,newValue:'7',url:lab.originA+'/',area:'sessionStorage'}]);
 // A subsequent local event confirms delivery queue progress on b.
 await a.getByLabel('保存領域').selectOption('localStorage');await click(a,'更新');
 rows.push({key:'lab23:value',oldValue:'7',newValue:'8',url:lab.originA+'/',area:'localStorage'});
 await expect.poll(()=>events(b)).toEqual(rows);
 expect(await events(a)).toEqual([]);expect(await events(other)).toEqual([]);
 await click(b,'ログ消去');expect(await events(b)).toEqual([]);
 expect((await state(b)).value).toBe('8');
});
test('LAB-23 local-only instructions and public artifact boundary',async({page})=>{
 for(const base of ['','http://127.0.0.1:4174/html5_lv2/']){
  await page.goto(base+'/#lab-23'.replace(/^\//,base?'':'/'));
  await expect(page.getByRole('heading',{level:1})).toContainText('LAB-23');
  await expect(page.locator('#LAB-23-crud')).toContainText('4182');
  await expect(page.locator('#LAB-23-events')).toContainText('sessionStorage');
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
 const response=await page.request.get('http://127.0.0.1:4174/html5_lv2/data/lab-sources/LAB-23.json');
 expect(await response.json()).toEqual({id:'LAB-23',examples:{}});
});

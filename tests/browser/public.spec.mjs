import {test,expect} from '@playwright/test';
const root='http://127.0.0.1:4174/html5_lv2/';
test('public artifact works at project subpath and excludes internal paths',async({page,request})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(root+'#day-03');
 await expect(page.getByRole('heading',{level:1})).toContainText('DAY-03');
 await expect(page.getByRole('button',{name:'学習完了にする'})).toBeVisible();
 await page.getByRole('navigation',{name:'メインナビゲーション'}).getByRole('link',{name:'ホーム'}).click();
 await expect(page.getByRole('heading',{level:1})).toContainText('HTML5 レベル2');
 expect(errors).toEqual([]);
 const response=await request.get(root+'data/catalog.json'),catalog=await response.json();
 expect(catalog.entries.find(e=>e.id==='DAY-03').ready).toBe(true);
 const draft=catalog.entries.find(e=>!e.ready);
 if(draft)expect((await request.get(root+'data/content/'+draft.id+'.json')).status()).toBe(404);
 for(const p of ['playground/sandbox.js','playground/model.js','plan/tasks.json','fixtures/server.mjs','.git/config','package.json'])expect((await request.get(root+p)).status()).toBe(404);
 const html=await (await request.get(root)).text();expect(html).toContain("worker-src 'none'");expect(html).toContain("frame-src 'none'");
});
test('public lab module displays code without creating an execution context',async({page})=>{
 const id='LAB-03',example={id:'LAB-03-example',title:'読解テスト',mode:'worker',source:{js:'example.js'},context:'classic worker',requirements:[],expected:{log:'test'},reset:'新規環境'};
 await page.route('**/data/catalog.json',r=>r.fulfill({json:{version:1,entries:[{id,kind:'lab',title:'読解',scope:[],ready:true,terms:[]}],scopes:[],labTargets:{}}}));
 await page.route('**/data/content/LAB-03.json',r=>r.fulfill({json:{id,kind:'lab',title:'読解',status:'verified',sources:[],examples:[example]}}));
 await page.route('**/data/lab-sources/LAB-03.json',r=>r.fulfill({json:{id,examples:{[example.id]:{js:'globalThis.executed=true;'}}}}));
 await page.goto(root+'#lab-03');
 await expect(page.getByRole('heading',{name:'読解テスト'})).toBeVisible();
 await expect(page.locator('main code')).toContainText('globalThis.executed=true;');
 await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>globalThis.executed)).toBeUndefined();
});

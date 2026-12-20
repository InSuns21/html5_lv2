import {test,expect} from '@playwright/test';
const root='http://127.0.0.1:4175/html5_lv2/',runner='http://127.0.0.2:4176/worker.html',normal='http://127.0.0.1:4174/html5_lv2/';
const reps=[
 ['02','types','log: "types"','log: "changed-02" 5'],
 ['03','conversion','log: "加算"','log: "changed-03" 5'],
 ['09','loop','log: "promise"','log: "changed-09" 5'],
 ['10','await','log: "C" 7','log: "changed-10" 5']
];
test('representative real Worker examples and edited input, reset and disposal',async({page})=>{
 for(const [day,example,initial,changed] of reps){
  await page.goto(root+'#lab-'+day);
  const section=page.locator('#LAB-'+day+'-'+example),editor=section.getByRole('textbox'),logs=section.getByRole('log');
  await expect(editor).toBeEditable();await expect(logs).toBeEmpty();
  const original=await editor.inputValue();
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(logs).toContainText(initial,{timeout:8000});
  await section.getByRole('button',{name:'停止',exact:true}).click();
  await expect(section.locator('iframe')).toHaveCount(0);
  await editor.fill('Promise.resolve(5).then(v=>console.log("changed-'+day+'",v));');
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(logs).toContainText(changed,{timeout:8000});
  await section.getByRole('button',{name:'初期化'}).click();
  await expect(editor).toHaveValue(original);await expect(logs).toBeEmpty();
  await expect(section.locator('iframe')).toHaveCount(0);
 }
 await page.goto(root+'#lab-02');
 const s=page.locator('#LAB-02-types');
 await s.getByRole('textbox').fill('while(true){}');
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.getByRole('status')).toHaveText('実行中',{timeout:8000});
 await page.getByRole('navigation',{name:'メインナビゲーション'}).getByRole('link',{name:'ホーム'}).click();
 await expect(page.locator('iframe')).toHaveCount(0);
});
test('candidate worker isolation, network rejection, log and time limits, exceptions',async({page})=>{
 let probes=0;await page.route('**/candidate-probe',route=>{probes++;return route.fulfill({body:'probe'});});
 await page.goto(root+'#lab-02');
 const history=JSON.stringify({version:1,records:[]});
 await page.evaluate(v=>localStorage.setItem('html5lv2.progress.v1',v),history);
 const s=page.locator('#LAB-02-types'),editor=s.getByRole('textbox'),logs=s.getByRole('log'),run=s.getByRole('button',{name:'実行',exact:true});
 await editor.fill('console.log(self.origin,typeof document,typeof localStorage,typeof Worker); fetch("http://127.0.0.1:4175/candidate-probe").then(()=>console.log("unexpected"),()=>console.log("blocked")); try{importScripts("http://127.0.0.1:4175/candidate-probe")}catch(e){console.log("import blocked")}');
 await run.click();
 await expect(s.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 await expect(logs).toContainText('"null" "undefined" "undefined" "undefined"',{timeout:8000});
 await expect(logs).toContainText('"blocked"');await expect(logs).toContainText('"import blocked"');expect(probes).toBe(0);
 expect(await page.evaluate(()=>localStorage.getItem('html5lv2.progress.v1'))).toBe(history);
 await s.getByRole('button',{name:'停止',exact:true}).click();
 await editor.fill('throw new TypeError("candidate error")');await run.click();
 await expect(logs).toContainText('TypeError: candidate error',{timeout:8000});
 await s.getByRole('button',{name:'停止',exact:true}).click();
 await editor.fill('Promise.reject("unhandled candidate")');await run.click();
 await expect(logs).toContainText('未処理の拒否',{timeout:8000});
 await s.getByRole('button',{name:'停止',exact:true}).click();
 await editor.fill('for(let i=0;i<200;i++)console.log(i)');await run.click();
 await expect(s.getByRole('status')).toHaveText('ログ上限で停止しました',{timeout:8000});
 expect((await logs.textContent()).trim().split('\n')).toHaveLength(100);
 await editor.fill('while(true){}');await run.click();
 await expect(s.getByRole('status')).toHaveText('時間上限で停止しました',{timeout:8000});
 await expect(s.locator('iframe')).toHaveCount(0);
});
test('candidate allowlist, one active run, direct frame and normal artifact separation',async({page,request})=>{
 await page.goto(root+'#lab-02');
 const first=page.locator('#LAB-02-types'),second=page.locator('#LAB-02-references');
 await first.getByRole('textbox').fill('while(true){}');await first.getByRole('button',{name:'実行',exact:true}).click();
 await expect(first.getByRole('status')).toHaveText('実行中');
 await second.getByRole('button',{name:'実行',exact:true}).click();
 await expect(first.locator('iframe')).toHaveCount(0);await expect(page.locator('iframe')).toHaveCount(1);
 await page.goto(root+'#lab-16');
 await expect(page.getByRole('heading',{level:1})).toContainText('LAB-16');
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 const sourceResponse=await request.get(root+'data/lab-sources/LAB-02.json');expect(sourceResponse.ok()).toBeTruthy();
 const data=await sourceResponse.json();data.examples['LAB-02-types'].js='console.log("altered");';
 await page.route('**/data/lab-sources/LAB-02.json',route=>route.fulfill({json:data}));
 await page.goto(root+'#lab-02');
 await expect(first.locator('code')).toContainText('altered');
 await expect(first.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 const html=await (await request.get(root)).text();expect(html).toContain("frame-src "+runner);expect(html).toContain("worker-src 'none'");
 const isolated=await request.get(runner);expect(isolated.ok()).toBeTruthy();expect(isolated.headers()['content-security-policy']).toContain('sandbox allow-scripts');
 expect((await request.get(root+'playground/worker-frame.html')).status()).toBe(404);
 expect((await request.get(normal+'playground/candidate-worker.js')).status()).toBe(404);
 expect((await request.get(normal+'playground/worker-frame.html')).status()).toBe(404);
 await page.goto(normal+'#lab-02');await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
});

import {test,expect} from '@playwright/test';
const worker={id:'LAB-02-worker',title:'Worker test',mode:'worker',source:{js:'worker.js'},context:'classic worker',requirements:[],reset:'新規Worker',expected:{log:'original'}};
const dom={id:'LAB-02-dom',title:'DOM test',mode:'iframe',source:{html:'dom.html',css:'dom.css',js:'dom.js'},context:'classic script',requirements:[],reset:'iframeを作り直す',expected:{text:'clicked'}};
const legacy={id:'LAB-02-legacy',title:'Legacy test',mode:'legacy',source:{js:'old.js'},context:'旧仕様',requirements:[],reset:'なし',expected:{note:'非対応'}};
const doc={id:'LAB-02',kind:'lab',title:'実行テスト',scope:['2.1.1'],status:'verified',sources:[],examples:[worker,dom,legacy]};
const data={id:doc.id,examples:{[worker.id]:{js:'console.log("original")'},[dom.id]:{html:'<button id="action">Change</button><output id="result">before</output>',css:'output{display:block}',js:'document.querySelector("#action").onclick=()=>{document.querySelector("#result").textContent="clicked";console.log("clicked");try{parent.localStorage.getItem("x")}catch(e){console.log(e.name)}}'}}};
async function open(page){
 await page.route('**/data/catalog.json',r=>r.fulfill({json:{version:1,entries:[{id:doc.id,kind:doc.kind,title:doc.title,scope:doc.scope,ready:true,terms:[]}],scopes:[]}}));
 await page.route('**/data/content/LAB-02.json',r=>r.fulfill({json:doc}));
 await page.route('**/data/lab-sources/LAB-02.json',r=>r.fulfill({json:data}));
 await page.goto('/#lab-02');
 await expect(page.getByRole('heading',{name:'Worker test'})).toBeVisible();
}
test('worker edit, asynchronous logs, isolation, reset and navigation',async({page})=>{
 let requested=0;await page.route('**/private-probe',r=>{requested++;return r.fulfill({body:'private'});});
 await open(page);
 const s=page.locator('#LAB-02-worker'),log=s.getByRole('log'),editor=s.getByRole('textbox');
 await expect(log).toBeEmpty();await expect(editor).toBeEditable();
 await editor.fill('console.log(typeof document,self.origin,typeof localStorage); const o={};o.self=o;console.log(o,NaN,undefined,-0,1n);Promise.resolve().then(()=>console.log("async"));fetch("http://127.0.0.1:4173/private-probe").then(()=>console.log("unexpected"),()=>console.log("blocked"));');
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(log).toContainText('"undefined" "null" "undefined"',{timeout:8000});
 await expect(log).toContainText('[Circular]');
 await expect(log).toContainText('NaN undefined -0 1n');
 await expect(log).toContainText('"async"');await expect(log).toContainText('"blocked"');expect(requested).toBe(0);
 await expect(s.getByRole('status')).toHaveText('時間上限で停止しました',{timeout:8000});
 await s.getByRole('button',{name:'初期化'}).click();await expect(editor).toHaveValue('console.log("original")');await expect(log).toBeEmpty();
 await editor.fill('while(true){}');await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.getByRole('status')).toHaveText('実行中');
 await s.getByRole('button',{name:'停止',exact:true}).click();await expect(s.getByRole('status')).toHaveText('停止しました');await expect(s.locator('iframe')).toHaveCount(0);
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await page.getByRole('navigation',{name:'メインナビゲーション'}).getByRole('link',{name:'ホーム'}).click();
 await expect(page.locator('iframe')).toHaveCount(0);
});
test('worker error, log cap and timeout are real browser events',async({page})=>{
 await open(page);const s=page.locator('#LAB-02-worker'),log=s.getByRole('log'),editor=s.getByRole('textbox'),run=s.getByRole('button',{name:'実行',exact:true});
 await editor.fill('throw new TypeError("test error")');await run.click();
 await expect(log).toContainText('TypeError: test error',{timeout:8000});
 await s.getByRole('button',{name:'停止',exact:true}).click();
 await editor.fill('for(let i=0;i<300;i++) console.log(i)');await run.click();
 await expect(s.getByRole('status')).toHaveText('ログ上限で停止しました',{timeout:8000});
 expect((await log.textContent()).trim().split('\n')).toHaveLength(100);
 await editor.fill('while(true){}');await run.click();await expect(s.getByRole('status')).toHaveText('時間上限で停止しました',{timeout:8000});
});
test('fixed DOM example, opaque sandbox, no editing or automatic legacy execution',async({page})=>{
 await open(page);const s=page.locator('#LAB-02-dom'),editor=s.getByRole('textbox');
 await expect(editor).not.toBeEditable();
 await s.getByRole('button',{name:'JavaScript',exact:true}).click();await expect(editor).toHaveValue(data.examples[dom.id].js);
 await expect(s.locator('iframe')).toHaveCount(0);
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=s.frameLocator('iframe');await frame.getByRole('button',{name:'Change'}).click();
 await expect(frame.locator('#result')).toHaveText('clicked');
 await expect(s.getByRole('log')).toContainText('"clicked"');
 await expect(s.getByRole('log')).toContainText('"SecurityError"');
 await expect(page.locator('#LAB-02-legacy').getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await page.setViewportSize({width:360,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await s.getByRole('button',{name:'初期化'}).click();await expect(s.locator('iframe')).toHaveCount(0);
});

test('fixed frame cannot modify synthetic learner history or load blocked image',async({page})=>{
 let requests=0;await page.route('**/audit-probe',r=>{requests++;return r.fulfill({body:'test'});});
 await open(page);
 const stored=JSON.stringify({version:1,records:[]});
 await page.evaluate(value=>localStorage.setItem('html5lv2.progress.v1',value),stored);
 const s=page.locator('#LAB-02-dom');
 await s.getByRole('button',{name:'実行',exact:true}).click();
 const iframe=s.locator('iframe');
 await expect(iframe).toHaveAttribute('sandbox','allow-scripts');
 const frame=await iframe.contentFrame();
 await frame.getByRole('button',{name:'Change'}).click();
 await expect(s.getByRole('log')).toContainText('SecurityError');
 const result=await page.frames().find(f=>f.parentFrame()===page.mainFrame()).evaluate(async()=>{
  let blocked=false;try{parent.localStorage.setItem('html5lv2.progress.v1','changed');}catch(e){blocked=e.name==='SecurityError';}
  const image=new Image();const settled=new Promise(resolve=>{image.onload=()=>resolve(false);image.onerror=()=>resolve(true);});
  image.src='http://127.0.0.1:4173/audit-probe';document.body.append(image);
  return {blocked,imageBlocked:await settled};
 });
 expect(result).toEqual({blocked:true,imageBlocked:true});
 expect(requests).toBe(0);
 expect(await page.evaluate(()=>localStorage.getItem('html5lv2.progress.v1'))).toBe(stored);
 await s.getByRole('button',{name:'プレビューを閉じる'}).click();await expect(iframe).toHaveCount(0);
});
test('public lab presentation renders source as inert text',async({page})=>{
 await open(page);
 await page.evaluate(async({doc,data})=>{
  const {renderLab}=await import('/playground/read-only.js');
  data.examples['LAB-02-dom'].html='<img src="/audit-probe" onerror="window.auditExecuted=true">';
  document.querySelector('main').replaceChildren(renderLab(doc,data).element);
 },{doc,data});
 await expect(page.locator('main')).toContainText('<img src="/audit-probe"');
 await expect(page.locator('main iframe,main img,main textarea')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 expect(await page.evaluate(()=>window.auditExecuted)).toBeUndefined();
 await expect(page.locator('main')).toContainText('期待結果（実測ではありません）');
});

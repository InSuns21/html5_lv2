import {test,expect} from '@playwright/test';
const root='http://127.0.0.1:4175/html5_lv2/',normal='http://127.0.0.1:4174/html5_lv2/',isolated='http://127.0.0.2:4176/dom/';
async function start(page,day,id){
 await page.goto(root+'#lab-'+day);
 const s=page.locator('#'+id);
 await expect(s.getByRole('textbox')).not.toBeEditable();
 await expect(s.locator('iframe')).toHaveCount(0);
 await s.getByRole('button',{name:'実行',exact:true}).click();
 await expect(s.getByRole('status')).toHaveText('実行中');
 return {s,f:s.frameLocator('iframe'),logs:s.getByRole('log')};
}
test('fixed DOM operations, reset, events, canvas and SVG execute in real preview',async({page})=>{
 let {s,f,logs}=await start(page,'11','LAB-11-tree');
 await f.locator('#inspect').click();await expect(logs).toContainText('log: "counts" 1 4');
 await f.locator('#remove').click();await f.locator('#inspect').click();await expect(logs).toContainText('log: "counts" 0 3');
 await s.getByRole('button',{name:'初期化'}).click();await expect(s.locator('iframe')).toHaveCount(0);await expect(logs).toBeEmpty();
 await s.getByRole('button',{name:'実行',exact:true}).click();await f.locator('#inspect').click();await expect(logs).toContainText('log: "counts" 1 4');
 ({s,f,logs}=await start(page,'13','LAB-13-propagation'));
 await f.locator('#inner').click();await expect(logs).toContainText('parent capture');await expect(logs).toContainText('parent bubble');
 ({s,f,logs}=await start(page,'19','LAB-19-rectangles'));
 await expect(logs).toContainText('log: "draw" 255 255 true false');
 await f.locator('#clear').click();await expect(logs).toContainText('log: "clear" 0 0 true false');
 ({s,f,logs}=await start(page,'21','LAB-21-svg'));
 await expect(logs).toContainText('log: "svg" true true 10 20 40');
 await f.locator('#position').selectOption('40');await f.locator('#scale').selectOption('1');await f.locator('#update').click();
 await expect(logs).toContainText('log: "svg" true true 40 20 20');
 await s.getByRole('button',{name:'プレビューを閉じる'}).click();await expect(s.locator('iframe')).toHaveCount(0);
 ({s,f,logs}=await start(page,'21','LAB-21-time'));
 await expect(logs).toContainText('log: "motion" 20 30 true');
 await page.getByRole('navigation',{name:'メインナビゲーション'}).getByRole('link',{name:'ホーム'}).click();
 await expect(page.locator('iframe')).toHaveCount(0);
});
test('fixed DOM isolation, blocked network, spoof rejection and altered sources',async({page,request})=>{
 let probes=0;await page.route('**/dom-probe',route=>{probes++;return route.fulfill({body:'probe'});});
 const {s,f,logs}=await start(page,'11','LAB-11-tree');
 await expect(s.locator('iframe')).toHaveAttribute('sandbox','allow-scripts');
 const frame=page.frames().find(frame=>frame.url()===isolated+'LAB-11-tree.html');
 const result=await frame.evaluate(async()=>{
  let parentBlocked=false,storageBlocked=false;
  try{void parent.document.body;}catch{parentBlocked=true;}
  try{void localStorage.length;}catch{storageBlocked=true;}
  let networkBlocked=false;
  try{await fetch('http://127.0.0.1:4175/dom-probe');}catch{networkBlocked=true;}
  return {origin:self.origin,parentBlocked,storageBlocked,networkBlocked,worker:typeof Worker};
 });
 expect(result).toMatchObject({origin:'null',parentBlocked:true,storageBlocked:true,networkBlocked:true});expect(probes).toBe(0);
 await page.evaluate(()=>window.postMessage({runId:'0'.repeat(32),kind:'log',text:'forged'},'*'));
 await f.locator('#inspect').click();await expect(logs).toContainText('counts');await expect(logs).not.toContainText('forged');
 const res=await request.get(isolated+'LAB-11-tree.html');expect(res.ok()).toBeTruthy();
 expect(res.headers()['content-security-policy']).toContain("worker-src 'none'");
 expect((await request.get(isolated+'LAB-11-unknown.html')).status()).toBe(404);
 expect((await request.get(root+'playground/dom/LAB-11-tree.html')).status()).toBe(404);
 expect((await request.get(normal+'playground/dom/LAB-11-tree.html')).status()).toBe(404);
 await page.goto(root+'#home');
 await page.route('**/data/lab-sources/LAB-11.json',async route=>{
  const response=await route.fetch(),data=await response.json();data.examples['LAB-11-tree'].html='<img src=x onerror=alert(1)>';await route.fulfill({json:data});
 });
 await page.goto(root+'#lab-11');await expect(s.locator('code').first()).toContainText('<img src=x onerror=alert(1)>');
 await expect(s.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);await expect(s.locator('img')).toHaveCount(0);
});

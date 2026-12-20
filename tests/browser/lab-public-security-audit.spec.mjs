import {test,expect} from '@playwright/test';
import {DOM_PINS} from '../../scripts/lab-candidate-pins.mjs';
import {CANDIDATE_PARENT,CANDIDATE_RUNNER,domRunnerUrl} from '../../src/playground/candidate-policy.js';
const candidate=CANDIDATE_PARENT+'/html5_lv2/',normal='http://127.0.0.1:4174/html5_lv2/';

test('all isolated runner responses enforce the local candidate header contract',async({request})=>{
 const urls=[CANDIDATE_RUNNER,...Object.keys(DOM_PINS).map(domRunnerUrl)];
 expect(urls).toHaveLength(32);
 for(const url of urls){
  const response=await request.get(url);
  expect(response.status(),url).toBe(200);
  const h=response.headers(),csp=h['content-security-policy'];
  expect(csp,url).toContain('frame-ancestors '+CANDIDATE_PARENT);
  expect(csp,url).toContain('sandbox allow-scripts');
  expect(csp,url).toContain("connect-src 'none'");
  expect(csp,url).toContain("form-action 'none'");
  expect(csp,url).not.toContain('unsafe-eval');
  expect(csp,url).not.toContain('allow-same-origin');
  expect(h['referrer-policy'],url).toBe('no-referrer');
  expect(h['cache-control'],url).toBe('no-store');
  for(const permission of ['geolocation','camera','microphone','accelerometer','gyroscope','magnetometer','payment','usb'])
   expect(h['permissions-policy'],url).toContain(permission+'=()');
 }
});

test('direct runner documents remain inert without an embedding parent',async({page})=>{
 const workers=[];page.on('worker',w=>workers.push(w.url()));
 for(const url of [CANDIDATE_RUNNER,domRunnerUrl('LAB-11-tree')]){
  await page.goto(url);
  expect(await page.evaluate(()=>window.parent===window)).toBe(true);
  await expect(page.locator('#fixed-example')).toHaveCount(0);
  await expect(page.locator('body > :not(script)')).toHaveCount(0);
 }
 expect(workers).toEqual([]);
});

test('ordinary artifact never enables runner through URL flags',async({page,request})=>{
 for(const path of ['playground/candidate-worker.js','playground/candidate-allowlist.js','playground/candidate-policy.js','playground/worker-frame.html','playground/dom/LAB-11-tree.html','fixtures/server.mjs']){
  expect((await request.get(normal+path)).status(),path).toBe(404);
 }
 for(const id of ['lab-02','lab-11']){
  await page.goto(normal+'?candidate=1&playground=1#'+id);
  await expect(page.getByRole('heading',{level:1})).toContainText(id.toUpperCase());
  await expect(page.locator('main iframe,main textarea')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 }
});

test('candidate mock mode does not mount a runner or expose experiment links',async({page})=>{
 const runnerRequests=[];
 page.on('request',r=>{if(new URL(r.url()).origin===new URL(CANDIDATE_RUNNER).origin)runnerRequests.push(r.url());});
 await page.goto(candidate+'#mock-a');
 await expect(page.getByRole('heading',{level:1})).toContainText('MOCK-A');
 await page.getByRole('button',{name:'模試を開始'}).click();
 await expect(page.getByRole('timer')).toBeVisible();
 await expect(page.getByRole('button',{name:'実行',exact:true})).toHaveCount(0);
 await expect(page.locator('main iframe,main textarea,main a[data-lab-example],main a[href^="#lab-"]')).toHaveCount(0);
 await expect(page.getByText('正答・解説',{exact:true})).toHaveCount(0);
 expect(runnerRequests).toEqual([]);
});

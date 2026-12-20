import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {CANDIDATE_PARENT,domRunnerUrl} from '../../src/playground/candidate-policy.js';
const candidate=CANDIDATE_PARENT+'/html5_lv2/';
// Test-only loopback probe: synthetic paths and values, never learner data.
async function withProbe(fn){
 const hits=[];
 const server=createServer((req,res)=>{
  hits.push({path:req.url,method:req.method});
  res.writeHead(200,{'Content-Type':'text/plain','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});res.end('synthetic probe');
 });
 server.on('upgrade',(req,socket)=>{hits.push({path:req.url,method:'UPGRADE'});socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');});
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok);});
 try{await fn('http://127.0.0.1:'+server.address().port,hits);}
 finally{server.closeAllConnections();await new Promise(ok=>server.close(ok));}
}
async function startDOM(page){
 await page.goto(candidate+'#lab-11');
 const section=page.locator('#LAB-11-tree');
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.getByRole('status')).toHaveText('実行中');
 const frame=page.frames().find(f=>f.url()===domRunnerUrl('LAB-11-tree'));
 expect(frame).toBeTruthy();
 return {section,frame};
}
test('candidate Worker rejects XHR and WebSocket before a loopback server receives a request',async({page})=>{
 await withProbe(async(origin,hits)=>{
  await page.goto(candidate+'#lab-02');
  const section=page.locator('#LAB-02-types');
  const js="try{const xhr=new XMLHttpRequest();xhr.onerror=()=>console.log('xhr blocked');xhr.onload=()=>console.log('xhr unexpected');xhr.open('GET',"+JSON.stringify(origin+'/xhr')+");xhr.send();}catch(e){console.log('xhr blocked');}\n"+
  "try{const ws=new WebSocket("+JSON.stringify(origin.replace('http:','ws:')+'/ws')+");ws.onerror=()=>console.log('ws blocked');ws.onopen=()=>{console.log('ws unexpected');ws.close();};}catch(e){console.log('ws blocked');}";
  await section.getByRole('textbox').fill(js);
  await section.getByRole('button',{name:'実行',exact:true}).click();
  await expect(section.getByRole('log')).toContainText('xhr blocked',{timeout:8000});
  await expect(section.getByRole('log')).toContainText('ws blocked',{timeout:8000});
  await expect(section.getByRole('status')).toHaveText('時間上限で停止しました',{timeout:8000});
  expect(hits).toEqual([]);
 });
});
test('fixed DOM candidate denies sensitive permissions and top navigation / popups',async({page,context})=>{
 await withProbe(async(origin,hits)=>{
  await context.grantPermissions(['geolocation'],{origin:CANDIDATE_PARENT});
  await context.setGeolocation({latitude:0,longitude:0});
  await context.addCookies([{name:'audit_probe',value:'synthetic',url:CANDIDATE_PARENT}]);
  const {section,frame}=await startDOM(page);
  const states=await frame.evaluate(async()=>{
   const result={};
   for(const name of ['geolocation','camera','microphone'])result[name]=(await navigator.permissions.query({name})).state;
   try{void document.cookie;result.cookieBlocked=false;}catch{result.cookieBlocked=true;}
   return result;
  });
  // Chromium's DevTools permission override can report granted in Permissions API
  // even where the actual feature is blocked. Do not treat the query as access proof.
  const geo=await frame.evaluate(async()=>{
   const policy=document.permissionsPolicy??document.featurePolicy;
   const result=await new Promise(resolve=>{
    navigator.geolocation.getCurrentPosition(()=>resolve({success:true}),e=>resolve({success:false,code:e.code}),{timeout:1500});
   });
   return {policy:policy?policy.allowsFeature('geolocation'):null,...result};
  });
  console.log('synthetic permissions audit',JSON.stringify({browserQuery:states,geolocationAPI:geo}));
  expect(states.camera).toBe('denied');expect(states.microphone).toBe('denied');expect(states.cookieBlocked).toBe(true);
  if(geo.policy!==null)expect(geo.policy).toBe(false);
  expect(geo).toMatchObject({success:false,code:1});
  await frame.evaluate(url=>{
   // Instrument only this test frame; these controls are not deployed examples.
   const button=document.createElement('button');button.id='audit-probe';button.textContent='synthetic audit';
   button.addEventListener('click',()=>{
    try{top.location.href=url+'/top';}catch{}
    button.dataset.popupBlocked=String(window.open(url+'/popup')===null);
   });document.body.append(button);
  },origin);
  await frame.locator('#audit-probe').click();
  await expect(frame.locator('#audit-probe')).toHaveAttribute('data-popup-blocked','true');
  expect(page.url()).toBe(candidate+'#lab-11');
  expect(context.pages()).toHaveLength(1);
  expect(await page.evaluate(()=>document.cookie)).toContain('audit_probe=synthetic');
  await section.getByRole('button',{name:'プレビューを閉じる'}).click();
  await expect(section.locator('iframe')).toHaveCount(0);
  expect(hits).toEqual([]);
 });
});
test('fixed DOM ignores stale IDs and oversized or malformed messages from the active frame',async({page})=>{
 // Capture the synthetic test run's actual ID at the receiving end, without modifying the runner.
 await page.addInitScript(()=>{
  if(window===parent)return;
  window.addEventListener('message',e=>{
   if(e.source===parent&&e.data?.kind==='start')window.__auditRunId=e.data.runId;
  });
 });
 let {section,frame}=await startDOM(page);
 const oldId=await frame.evaluate(()=>window.__auditRunId);
 expect(oldId).toMatch(/^[0-9a-f]{32}$/);
 await section.getByRole('button',{name:'プレビューを閉じる'}).click();
 await section.getByRole('button',{name:'実行',exact:true}).click();
 await expect(section.getByRole('status')).toHaveText('実行中');
 frame=page.frames().find(f=>f.url()===domRunnerUrl('LAB-11-tree'));
 const newId=await frame.evaluate(()=>window.__auditRunId);
 expect(newId).toMatch(/^[0-9a-f]{32}$/);expect(newId).not.toBe(oldId);
 await frame.evaluate(({oldId,origin})=>{
  const id=window.__auditRunId;
  parent.postMessage({runId:oldId,kind:'log',text:'audit stale'},origin);
  parent.postMessage({runId:id,kind:'log',text:'audit oversized '+ 'x'.repeat(2049)},origin);
  parent.postMessage({runId:id,kind:'log',text:'audit extra',extra:true},origin);
  parent.postMessage({runId:id,kind:'unknown',text:'audit unknown'},origin);
 },{oldId,origin:CANDIDATE_PARENT});
 await frame.locator('#inspect').click();
 const log=section.getByRole('log');
 await expect(log).toContainText('counts');
 await expect(log).not.toContainText('audit stale');
 await expect(log).not.toContainText('audit oversized');
 await expect(log).not.toContainText('audit extra');
 await expect(log).not.toContainText('audit unknown');
});

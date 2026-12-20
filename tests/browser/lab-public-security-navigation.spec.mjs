import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {writeFile,unlink} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {CANDIDATE_PARENT,CANDIDATE_RUNNER,domRunnerUrl} from '../../src/playground/candidate-policy.js';
const candidate=CANDIDATE_PARENT+'/html5_lv2/';
async function withProbe(fn){
 const hits=[];
 const server=createServer((req,res)=>{
  hits.push(req.url);
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  if(req.url==='/embed')res.end('<!doctype html><title>Unapproved parent</title><iframe src="'+CANDIDATE_RUNNER+'"></iframe><iframe src="'+domRunnerUrl('LAB-11-tree')+'"></iframe>');
  else res.end('<!doctype html><title>Synthetic navigation probe</title>');
 });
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
 expect(frame).toBeTruthy();return {section,frame};
}
test('runner frame-ancestors blocks an unapproved embedding origin',async({page})=>{
 await withProbe(async(origin)=>{
  const requested=new Set();page.on('request',r=>requested.add(r.url()));
  await page.goto(origin+'/embed');
  await expect(page.locator('iframe')).toHaveCount(2);
  for(const url of [CANDIDATE_RUNNER,domRunnerUrl('LAB-11-tree')])expect(requested.has(url)).toBe(true);
  const children=page.frames().filter(f=>f.parentFrame()===page.mainFrame());
  expect(children).toHaveLength(2);
  for(const child of children){const title=await child.title();expect(title).not.toBe('固定DOM実験');expect(title).not.toBe('隔離Worker候補');}
 });
});
test('unexpected navigation to another pinned runner disposes the active preview',async({page})=>{
 const {section,frame}=await startDOM(page);
 await frame.evaluate(url=>{setTimeout(()=>location.assign(url),0);},domRunnerUrl('LAB-11-mutation'));
 await expect(section.locator('iframe')).toHaveCount(0);
 await expect(section.getByRole('status')).toHaveText('予期しない隔離文書の移動により停止しました');
 expect(page.url()).toBe(candidate+'#lab-11');
});
test('external self-navigation probe distinguishes network prevention from subsequent cleanup',async({page,browserName})=>{
 await withProbe(async(origin,hits)=>{
  const {section,frame}=await startDOM(page);
  // A synthetic click attempts only a controlled loopback URL, never real data.
  await frame.evaluate(url=>{
   const a=document.createElement('a');a.id='audit-nav';a.href=url+'/self';a.textContent='Synthetic navigation';document.body.append(a);
  },origin);
  await frame.locator('#audit-nav').click();
  // Allow bounded observation of the blocked or completed navigation.
  await page.waitForTimeout(750);
  const count=hits.filter(x=>x==='/self').length;
  console.log('synthetic self navigation audit',JSON.stringify({browser:browserName,receivedRequests:count}));
  expect(page.url()).toBe(candidate+'#lab-11');
  if(count>0){
   // A hit is a residual risk, NOT evidence of network denial. Only cleanup is asserted.
   await expect(section.locator('iframe')).toHaveCount(0);
   await expect(section.getByRole('status')).toHaveText('予期しない隔離文書の移動により停止しました');
  }else if(await section.locator('iframe').count()){
   // A blocked navigation can leave the original document intact on some engines.
   await expect(section.getByRole('status')).toHaveText('実行中');
   await section.getByRole('button',{name:'プレビューを閉じる'}).click();
  }
  await expect(section.locator('iframe')).toHaveCount(0);
 });
});
test('candidate preview refuses a synthetic unlisted file added after build',async({request})=>{
 const name='audit-unlisted-'+randomUUID()+'.json',path=new URL('../../dist-lab-candidate/'+name,import.meta.url);
 await writeFile(path,'{"synthetic":true}\n',{flag:'wx'});
 try{
  expect((await request.get(candidate+name)).status()).toBe(404);
  expect((await request.get(candidate+'index.html')).status()).toBe(200);
  expect((await request.get(candidate+'playground/worker-frame.html')).status()).toBe(404);
 }finally{await unlink(path);}
});

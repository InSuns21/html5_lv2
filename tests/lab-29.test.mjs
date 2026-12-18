import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startSseLab} from '../content/labs/29/server.mjs';
const root=new URL('../content/labs/29/',import.meta.url);
test('LAB-29 fixed sources and metadata',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const p of Object.values(e.source))assert.ok(readFileSync(new URL(p,root)).length);}
 new vm.Script(readFileSync(new URL('events.js',root),'utf8'));
});
test('LAB-29 fixed SSE format, resume headers and local boundaries',async()=>{
 const lab=await startSseLab({port:0});const a=lab.origin;
 try{
  const page=await fetch(a);assert.equal(page.status,200);assert.match(await page.text(),/SSE 専用実験/);assert.ok(page.headers.get('content-security-policy').includes("connect-src 'self'"));
  for(const p of ['/server.mjs','/events.js?x=1','/README.md'])assert.equal((await fetch(a+p)).status,404);
  assert.equal((await fetch(a,{method:'POST'})).status,405);
  assert.equal(await new Promise((resolve,reject)=>{const req=request(a,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();}),421);
  assert.equal((await fetch(a+'/resume',{headers:{Origin:'https://untrusted.test'}})).status,403);
  assert.equal(await new Promise((resolve,reject)=>{const req=request(a+'/resume',{headers:{'Sec-Fetch-Site':'cross-site'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();}),403);
  const format=await fetch(a+'/format');assert.equal(format.headers.get('content-type'),'text/event-stream');assert.equal(await format.text(),': comment\nid: 7\ndata: 地図\ndata: 更新\n\nevent: progress\ndata: 42\n\nid:\ndata: reset\n\ndata: unfinished\n');
  const first=await fetch(a+'/resume');assert.equal(await first.text(),'retry: 100\nid: 1\ndata: first\n\n');
  const second=await fetch(a+'/resume',{headers:{'Last-Event-ID':'1'}});assert.equal(await second.text(),'id: 2\ndata: resumed after 1\n\n');
  assert.equal((await fetch(a+'/resume',{headers:{'Last-Event-ID':'2'}})).status,204);
  assert.equal((await fetch(a+'/resume',{headers:{'Last-Event-ID':'unknown'}})).status,400);
  const invalid=await fetch(a+'/invalid');assert.equal(invalid.headers.get('content-type'),'application/json');
 }finally{await lab.close();}
});

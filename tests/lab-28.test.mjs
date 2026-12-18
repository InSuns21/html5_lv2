import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {WebSocket} from 'ws';
import {startSocketLab} from '../content/labs/28/server.mjs';
const root=new URL('../content/labs/28/',import.meta.url);
test('LAB-28 fixed sources and metadata',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const p of Object.values(e.source))assert.ok(readFileSync(new URL(p,root)).length);}
 new vm.Script(readFileSync(new URL('socket.js',root),'utf8'));
});
function connect(url,origin){return new Promise((resolve,reject)=>{const ws=new WebSocket(url,{origin});ws.once('open',()=>resolve(ws));ws.once('error',reject);});}
function closed(ws){return new Promise(resolve=>ws.once('close',resolve));}
function reply(ws,data){return new Promise((resolve,reject)=>{ws.once('message',(data,binary)=>resolve({data,binary}));ws.send(data,error=>{if(error)reject(error);});});}
test('LAB-28 fixed endpoints, websocket payload and origin boundaries',async()=>{
 const lab=await startSocketLab({port:0});const a=lab.origin,u=a.replace('http:','ws:');
 try{
  const page=await fetch(a);assert.equal(page.status,200);assert.match(await page.text(),/WebSocket 専用実験/);assert.ok(page.headers.get('content-security-policy').includes('connect-src '+u));
  for(const path of ['/server.mjs','/socket.js?x=1','/README.md'])assert.equal((await fetch(a+path)).status,404);
  assert.equal((await fetch(a,{method:'POST'})).status,405);
  assert.equal(await new Promise((resolve,reject)=>{const req=request(a,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();}),421);
  await assert.rejects(connect(u+'/ws','https://untrusted.test'),/403/);await assert.rejects(connect(u+'/ws',undefined),/403/);await assert.rejects(connect(u+'/rejected',a),/403/);
  const ws=await connect(u+'/ws',a);
  const text=await reply(ws,'地図');assert.equal(text.binary,false);assert.equal(text.data.toString(),'地図');
  const binary=await reply(ws,Buffer.from([1,2,3]));assert.equal(binary.binary,true);assert.deepEqual(binary.data,Buffer.from([1,2,3]));
  const end=closed(ws);ws.send('not permitted');assert.equal(await end,1008);
  const large=await connect(u+'/ws',a);const ended=closed(large);large.send(Buffer.alloc(65));assert.equal(await ended,1009);
 }finally{await lab.close();}
});

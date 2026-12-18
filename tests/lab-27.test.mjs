import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startXhrLab} from '../content/labs/27/server.mjs';
const root=new URL('../content/labs/27/',import.meta.url);
test('LAB-27 fixed source and metadata',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
 assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const path of Object.values(e.source))assert.ok(readFileSync(new URL(path,root)).length>0);}
 new vm.Script(readFileSync(new URL('xhr.js',root),'utf8'));
});
test('LAB-27 real fixed endpoints, body and origin boundaries',async()=>{
 const lab=await startXhrLab({portA:0,portB:0});
 try{
  const a=lab.originA,b=lab.originB;
  assert.notEqual(a,b);
  const page=await fetch(a);assert.equal(page.status,200);assert.ok(page.headers.get('content-security-policy').includes("connect-src 'self' "+b));assert.match(await page.text(),/XHR 専用実験/);
  assert.equal((await fetch(a+'/server.mjs')).status,404);
  assert.equal((await fetch(a+'/xhr.js?x=1')).status,404);
  assert.deepEqual(await (await fetch(a+'/api/json')).json(),{value:42});
  assert.equal((await fetch(a+'/api/status/404')).status,404);
  const allow=await fetch(b+'/api/cors/allow',{headers:{Origin:a}});
  assert.equal(allow.headers.get('access-control-allow-origin'),a);assert.equal(allow.headers.get('access-control-expose-headers'),'X-Lab');
  assert.equal((await fetch(b+'/api/cors/deny',{headers:{Origin:a}})).headers.get('access-control-allow-origin'),null);
  assert.equal((await fetch(b+'/api/cors/allow',{headers:{Origin:'https://untrusted.test'}})).headers.get('access-control-allow-origin'),null);
  const post=(body,origin=a)=>fetch(a+'/api/upload',{method:'POST',headers:{Origin:origin,'Content-Type':'application/octet-stream'},body});
  assert.deepEqual(await (await post(new Uint8Array(4096).fill(65))).json(),{bytes:4096});
  assert.equal((await post(new Uint8Array(4096))).status,400);
  assert.equal((await post(new Uint8Array(8193))).status,413);
  assert.equal((await post(new Uint8Array(4096).fill(65),b)).status,403);
  assert.equal((await fetch(a+'/api/json',{method:'POST'})).status,405);
  const status=await new Promise((resolve,reject)=>{const req=request(a,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(status,421);
 }finally{await lab.close();}
});

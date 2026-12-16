import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startStorageLab} from '../content/labs/23/server.mjs';
const root=new URL('../content/labs/23/',import.meta.url);
test('LAB-23 fixed source, metadata and local-only modes',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
 assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const path of Object.values(e.source))assert.ok(readFileSync(new URL(path,root)).length>0);}
 new vm.Script(readFileSync(new URL('storage.js',root),'utf8'));
});
test('LAB-23 fixed routes and host boundary',async()=>{
 const lab=await startStorageLab({portA:0,portB:0});
 try{
  assert.notEqual(lab.originA,lab.originB);
  for(const origin of [lab.originA,lab.originB]){
   const page=await fetch(origin);assert.equal(page.status,200);
   assert.match(page.headers.get('content-security-policy'),/connect-src 'none'/);
   assert.match(await page.text(),/Web Storage 専用実験/);
   assert.equal((await fetch(origin+'/frame')).status,200);
   assert.equal((await fetch(origin+'/storage.js')).status,200);
   assert.equal((await fetch(origin+'/server.mjs')).status,404);
   assert.equal((await fetch(origin+'/storage.js?x=1')).status,404);
   assert.equal((await fetch(origin,{method:'POST'})).status,405);
   const status=await new Promise((resolve,reject)=>{const req=request(origin,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
   assert.equal(status,421);
  }
 }finally{await lab.close();}
});

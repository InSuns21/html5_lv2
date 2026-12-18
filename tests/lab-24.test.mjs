import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startIndexedDBLab} from '../content/labs/24/server.mjs';
const root=new URL('../content/labs/24/',import.meta.url);
test('LAB-24 fixed local source and metadata',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
 assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const path of Object.values(e.source))assert.ok(readFileSync(new URL(path,root)).length>0);}
 new vm.Script(readFileSync(new URL('idb.js',root),'utf8'));
});
test('LAB-24 fixed routes and host boundary',async()=>{
 const lab=await startIndexedDBLab({port:0});
 try{
  const page=await fetch(lab.origin);assert.equal(page.status,200);
  assert.match(page.headers.get('content-security-policy'),/connect-src 'none'/);
  assert.match(await page.text(),/IndexedDB 専用実験/);
  assert.equal((await fetch(lab.origin+'/idb.js')).status,200);
  for(const path of ['/server.mjs','/idb.js?x=1','/README.md'])assert.equal((await fetch(lab.origin+path)).status,404);
  assert.equal((await fetch(lab.origin,{method:'POST'})).status,405);
  const status=await new Promise((resolve,reject)=>{const req=request(lab.origin,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(status,421);
 }finally{await lab.close();}
});

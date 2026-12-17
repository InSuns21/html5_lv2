import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {request} from 'node:http';
import {examples} from './fixtures/lab-17.mjs';
import {startHistoryLab} from '../content/labs/17/server.mjs';
for(const {example,source} of examples)test(example.id+' source contract',()=>{
 assert.equal(example.mode,'local');for(const value of Object.values(source))assert.ok(value.length>0);new vm.Script(source.js);
});
test('LAB-17 loopback routes, methods, Host and CSP',async()=>{
 const lab=await startHistoryLab({port:0});
 try{
  assert.equal(new URL(lab.origin).hostname,'127.0.0.1');
  for(const path of ['/history','/location-a','/location-b?q=7','/location-c?q=9','/history.js','/location.js']){
   const res=await fetch(lab.origin+path);assert.equal(res.status,200);
   assert.match(res.headers.get('content-security-policy'),/connect-src 'none'/);
   assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
   assert.equal(res.headers.get('cache-control'),'no-store');
  }
  for(const path of ['/','/server.mjs','/location-b','/location-c?q=8','/history.js?x=1'])assert.equal((await fetch(lab.origin+path)).status,404);
  assert.equal((await fetch(lab.origin+'/history',{method:'POST'})).status,405);
  const status=await new Promise((resolve,reject)=>{const req=request(lab.origin+'/history',{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
  assert.equal(status,421);
 }finally{await lab.close();}
});

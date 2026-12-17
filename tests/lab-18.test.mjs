import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {request} from 'node:http';
import {examples} from './fixtures/lab-18.mjs';
import {startDebugLab} from '../content/labs/18/server.mjs';
for(const {example,source} of examples)test(example.id+' fixed local source',()=>{assert.equal(example.mode,'local');for(const value of Object.values(source))assert.ok(value.length>0);new vm.Script(source.js);});
test('LAB-18 loopback, fixed routes, Host and CSP',async()=>{const lab=await startDebugLab({port:0});try{assert.equal(new URL(lab.origin).hostname,'127.0.0.1');for(const path of ['/console','/console.js','/debug','/debug.js']){const r=await fetch(lab.origin+path);assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/connect-src 'none'/);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.equal(r.headers.get('cache-control'),'no-store');}for(const p of ['/','/server.mjs','/debug?x=1'])assert.equal((await fetch(lab.origin+p)).status,404);assert.equal((await fetch(lab.origin+'/debug',{method:'POST'})).status,405);const status=await new Promise((resolve,reject)=>{const req=request(lab.origin+'/debug',{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});assert.equal(status,421);}finally{await lab.close();}});

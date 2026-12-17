import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {request} from 'node:http';
import {examples} from './fixtures/lab-15.mjs';
import {normalizeSource} from '../src/playground/model.js';
import {startWindowLab} from '../content/labs/15/server.mjs';
for(const {example,source} of examples)test(example.id+' source contract',()=>{for(const value of Object.values(source))assert.ok(value.length>0);new vm.Script(source.js);if(example.mode==='iframe'){assert.equal(normalizeSource(example.mode,source).js,source.js);assert.ok(example.expected.logLines.length>0);}else assert.equal(example.mode,'local');});
test('LAB-15 local server fixed routes and boundary',async()=>{const lab=await startWindowLab({port:0});try{const page=await fetch(lab.origin);assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/connect-src 'none'/);assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(await page.text(),/Window 専用実験/);for(const path of ['/local.js','/popup'])assert.equal((await fetch(lab.origin+path)).status,200);for(const path of ['/server.mjs','/local.js?x=1'])assert.equal((await fetch(lab.origin+path)).status,404);assert.equal((await fetch(lab.origin,{method:'POST'})).status,405);const status=await new Promise((resolve,reject)=>{const req=request(lab.origin,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});assert.equal(status,421);}finally{await lab.close();}});

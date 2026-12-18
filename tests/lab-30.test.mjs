import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startDeviceLab} from '../content/labs/30/server.mjs';
const root=new URL('../content/labs/30/',import.meta.url);
test('LAB-30 fixed sources and syntax',()=>{const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));assert.equal(doc.examples.length,2);for(const e of doc.examples)for(const p of Object.values(e.source))assert.ok(readFileSync(new URL(p,root)).length);new vm.Script(readFileSync(new URL('device.js',root),'utf8'));});
test('LAB-30 loopback, fixed paths and no app connections',async()=>{const lab=await startDeviceLab({port:0});try{const a=lab.origin;const p=await fetch(a);assert.equal(p.status,200);assert.match(await p.text(),/端末情報専用実験/);assert.match(p.headers.get('content-security-policy'),/connect-src 'none'/);assert.equal(p.headers.get('cache-control'),'no-store');for(const path of ['/server.mjs','/device.js?x=1','/README.md'])assert.equal((await fetch(a+path)).status,404);assert.equal((await fetch(a,{method:'POST'})).status,405);assert.equal((await fetch(a,{headers:{Origin:'https://untrusted.test'}})).status,403);for(const [headers,status] of [[{Host:'untrusted.test'},421],[{'Sec-Fetch-Site':'cross-site'},403]])assert.equal(await new Promise((resolve,reject)=>{const q=request(a,{headers},res=>{res.resume();resolve(res.statusCode);});q.on('error',reject);q.end();}),status);}finally{await lab.close();}});

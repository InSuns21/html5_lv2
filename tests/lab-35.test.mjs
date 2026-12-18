import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startSecurityLab,probe} from '../content/labs/35/server.mjs';
const root=new URL('../content/labs/35/',import.meta.url);
const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
test('LAB-35 fixed metadata and source files',()=>{assert.equal(doc.examples.length,2);for(const e of doc.examples){assert.equal(e.mode,'local');for(const p of Object.values(e.source))assert.ok(readFileSync(new URL(p,root)).length);}});
test('LAB-35 real HTTP, TLS handshake, certificate rejection and isolation',async()=>{
 const lab=await startSecurityLab({httpPort:0,httpsPort:0});
 try{
  const e=doc.examples[0].expected;const plain=await probe(lab.httpOrigin);assert.deepEqual(plain,{...e.http,body:{value:42,transport:'HTTP'}});
  await assert.rejects(probe(lab.httpsOrigin),{code:e.untrusted});
  const encrypted=await probe(lab.httpsOrigin,{ca:lab.cert});assert.equal(encrypted.status,e.trusted.status);assert.equal(encrypted.authorized,e.trusted.authorized);assert.ok(e.trusted.transport.includes(encrypted.transport));assert.deepEqual(encrypted.body,{value:42,transport:encrypted.transport});
  const page=await fetch(lab.httpOrigin);assert.equal(page.status,200);assert.match(page.headers.get('content-security-policy'),/frame-ancestors 'none'/);assert.match(page.headers.get('permissions-policy'),/geolocation=\(\)/);assert.equal((await fetch(lab.httpOrigin+'/server.mjs')).status,404);assert.equal((await fetch(lab.httpOrigin+'/key.pem')).status,404);assert.equal((await fetch(lab.httpOrigin+'/probe?x=1')).status,404);assert.equal((await fetch(lab.httpOrigin+'/probe',{method:'POST'})).status,405);assert.equal((await fetch(lab.httpOrigin+'/probe',{headers:{Origin:'https://untrusted.test'}})).status,403);
 }finally{await lab.close();}
});

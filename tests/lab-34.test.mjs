import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import vm from 'node:vm';
import {startCorsLab} from '../content/labs/34/server.mjs';
const root=new URL('../content/labs/34/',import.meta.url);
test('LAB-34 fixed source and metadata',()=>{
 const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
 assert.equal(doc.examples.length,2);
 for(const e of doc.examples){assert.equal(e.mode,'local');for(const p of Object.values(e.source))assert.ok(readFileSync(new URL(p,root)).length);}
 new vm.Script(readFileSync(new URL('cors.js',root),'utf8'));
});
test('LAB-34 actual server policy and preflight response headers',async()=>{
 const lab=await startCorsLab({portA:0,portB:0});
 try{
  const a=lab.originA,b=lab.originB;assert.notEqual(a,b);
  const page=await fetch(a);assert.match(await page.text(),/CORS 専用実験/);assert.ok(page.headers.get('content-security-policy').includes("connect-src 'self' "+b));
  assert.equal((await fetch(a+'/server.mjs')).status,404);
  assert.equal((await fetch(a+'/cors.js?x=1')).status,404);
  assert.equal((await fetch(b+'/api/simple')).status,403);
  const other=await fetch(b+'/api/wildcard',{headers:{Origin:'https://untrusted.test'}});assert.equal(other.status,403);assert.equal(other.headers.get('access-control-allow-origin'),null);
  const pre=(path,header)=>fetch(b+'/api/'+path,{method:'OPTIONS',headers:{Origin:a,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':header}});
  const allowed=await pre('preflight','x-trace');assert.equal(allowed.status,204);assert.equal(allowed.headers.get('content-length'),null);assert.equal(allowed.headers.get('access-control-allow-origin'),a);assert.equal(allowed.headers.get('access-control-allow-methods'),'GET');assert.equal(allowed.headers.get('access-control-allow-headers'),'X-Trace');assert.equal(allowed.headers.get('access-control-max-age'),'0');
  assert.equal((await pre('blocked','x-blocked')).status,403);
  const actual=await fetch(b+'/api/preflight',{headers:{Origin:a,'X-Trace':'demo'}});assert.equal(actual.status,200);assert.deepEqual(await actual.json(),{value:42});
  const hidden=await fetch(b+'/api/hidden',{headers:{Origin:a}});assert.equal(hidden.headers.get('x-quota'),'7');assert.equal(hidden.headers.get('access-control-expose-headers'),null);
  const explicit=await fetch(b+'/api/explicit',{headers:{Origin:a}});assert.equal(explicit.headers.get('access-control-allow-origin'),a);assert.equal(explicit.headers.get('access-control-allow-credentials'),'true');assert.equal(explicit.headers.get('set-cookie'),null);
  const wildcard=await fetch(b+'/api/wildcard',{headers:{Origin:a}});assert.equal(wildcard.headers.get('access-control-allow-origin'),'*');
  assert.equal((await fetch(b+'/api/simple',{method:'POST',headers:{Origin:a}})).status,405);
  const status=await new Promise((resolve,reject)=>{const req=request(a,{headers:{Host:'untrusted.test'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});assert.equal(status,421);
  assert.ok(lab.snapshot().some(x=>x.path==='/api/preflight'&&x.method==='GET'&&x.hasTrace));
 }finally{await lab.close();}
});

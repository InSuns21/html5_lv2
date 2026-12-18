import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {request} from 'node:http';
import {startOfflineLab} from '../content/labs/33/server.mjs';
import {readScenario,readSwap,readUpdate,statusNames} from '../content/labs/33/legacy.mjs';
const root=new URL('../content/labs/33/',import.meta.url);
const doc=JSON.parse(readFileSync(new URL('index.json',root),'utf8'));
test('LAB-33 historical model and independent specification cases',()=>{
 assert.deepEqual(statusNames,['UNCACHED','IDLE','CHECKING','DOWNLOADING','UPDATEREADY','OBSOLETE']);
 const expected={initial:1,unchanged:1,update:4,resourceError:1,obsolete:5,initialError:0};
 const last={initial:'cached',unchanged:'noupdate',update:'updateready',resourceError:'error',obsolete:'obsolete',initialError:'error'};
 for(const [key,status] of Object.entries(expected)){const result=readScenario(key);assert.equal(result.status,status);assert.equal(result.events[0],'checking');assert.equal(result.events.at(-1),last[key]);assert.deepEqual(result,doc.examples[0].expected[key]);}
 assert.throws(()=>readScenario('constructor'),RangeError);
 for(const [associated,obsolete,newer,swap,update] of [[true,false,true,'switch','start-background-update'],[true,true,false,'detach','InvalidStateError'],[true,false,false,'InvalidStateError','start-background-update'],[false,false,true,'InvalidStateError','InvalidStateError']]){assert.equal(readSwap(associated,obsolete,newer),swap);assert.equal(readUpdate(associated,obsolete),update);}
 assert.equal(doc.examples[0].mode,'legacy');assert.equal(doc.examples[0].test.status,'unavailable');
 for(const e of doc.examples)for(const f of Object.values(e.source))assert.ok(readFileSync(new URL(f,root)).length);
});
test('LAB-33 loopback fixed HTTP routes and isolation',async()=>{
 const lab=await startOfflineLab({port:0});try{
 const a=lab.origin,p=await fetch(a);assert.equal(p.status,200);assert.match(await p.text(),/オフライン・キャッシュ専用実験/);
 const csp=p.headers.get('content-security-policy');for(const pattern of [/connect-src 'self'/,/worker-src 'none'/,/frame-ancestors 'none'/])assert.match(csp,pattern);
 assert.equal(p.headers.get('cache-control'),'no-store');assert.equal((await fetch(a+'/probe-ok')).status,200);assert.equal((await fetch(a+'/probe-unavailable')).status,503);
 for(const path of ['/server.mjs','/index.json','/README.md','/sample.appcache.txt','/cached-demo','/offline.mjs?x=1'])assert.equal((await fetch(a+path)).status,404);
 assert.equal((await fetch(a,{method:'POST'})).status,405);assert.equal((await fetch(a,{headers:{Origin:'https://untrusted.test'}})).status,403);
 for(const [headers,status] of [[{Host:'untrusted.test'},421],[{'Sec-Fetch-Site':'cross-site'},403]])assert.equal(await new Promise((resolve,reject)=>{const q=request(a,{headers},res=>{res.resume();resolve(res.statusCode);});q.on('error',reject);q.end();}),status);
 }finally{await lab.close();}
});

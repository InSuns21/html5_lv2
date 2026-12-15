import test from 'node:test';
import assert from 'node:assert/strict';
import {request} from 'node:http';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {startFixtures} from '../fixtures/server.mjs';

test('two independent loopback origins and explicit HTTP/CORS routes',async t=>{
 const f=await startFixtures({portA:0,portB:0});t.after(()=>f.close());
 assert.notEqual(f.originA,f.originB);
 const a=f.originA,b=f.originB;
 assert.deepEqual(await (await fetch(a+'/api/json')).json(),{message:'fixture',value:42});
 const permit=await fetch(b+'/api/cors/allow',{headers:{Origin:a}});
 assert.equal(permit.headers.get('access-control-allow-origin'),a);
 assert.equal(permit.headers.get('access-control-expose-headers'),'X-Fixture');
 for(const origin of ['https://example.invalid','null']){
  const r=await fetch(b+'/api/cors/allow',{headers:{Origin:origin}});
  assert.equal(r.headers.get('access-control-allow-origin'),null);
 }
 const deny=await fetch(b+'/api/cors/deny',{headers:{Origin:a}});
 assert.equal(deny.status,200);assert.equal(deny.headers.get('access-control-allow-origin'),null);
 const preflight=await fetch(b+'/api/cors/allow',{method:'OPTIONS',headers:{Origin:a,'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'x-fixture'}});
 assert.equal(preflight.status,204);assert.equal(preflight.headers.get('access-control-allow-headers'),'X-Fixture');
 const rejected=await fetch(b+'/api/cors/allow',{method:'OPTIONS',headers:{Origin:a,'Access-Control-Request-Method':'POST','Access-Control-Request-Headers':'x-fixture'}});
 assert.equal(rejected.status,403);
 assert.equal((await fetch(a+'/api/status/404')).status,404);
 assert.equal((await fetch(a+'/api/status/503')).status,503);
 assert.equal((await fetch(a+'/package.json')).status,404);
 assert.equal((await fetch(a+'/api/json',{method:'POST'})).status,405);
 const status=await new Promise((resolve,reject)=>{const req=request(a+'/api/json',{headers:{Host:'example.invalid'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);req.end();});
 assert.equal(status,421);
});
test('finite SSE and real WebSocket echo, origin rejection and cleanup',async t=>{
 const f=await startFixtures({portA:0,portB:0});t.after(()=>f.close());
 const r=await fetch(f.originB+'/api/sse',{headers:{Origin:f.originA}});
 assert.match(r.headers.get('content-type'),/^text\/event-stream/);
 assert.equal(r.headers.get('access-control-allow-origin'),f.originA);
 assert.equal(await r.text(),'id: 1\ndata: event-1\n\nid: 2\ndata: event-2\n\nid: 3\ndata: event-3\n\n');
 const url=f.originB.replace('http:','ws:')+'/ws';
 const ws=new WebSocket(url,{origin:f.originA});await once(ws,'open');
 const msg=once(ws,'message');ws.send('fixture');assert.equal(String((await msg)[0]),'fixture');
 const closed=once(ws,'close');ws.close();await closed;
 const blocked=new WebSocket(url,{origin:'https://example.invalid'});
 const [err]=await once(blocked,'error');assert.match(err.message,/403/);
 await f.close();
});

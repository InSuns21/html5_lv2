import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.3.3.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const [live,fixed]=blocks.filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.3.3 covers assigned details, lab and both scripts',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.3.3').map(d=>d.id).sort());
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-21'));
 new vm.Script(live);new vm.Script(fixed);
});
test('REF-2.3.3 fixed callback queue verifies cancellation, one-shot and requeue',async()=>{
 const callbacks=new Map();let seq=0;const logs=[];
 const runFrame=time=>{for(const id of [...callbacks.keys()]){if(callbacks.has(id)){const f=callbacks.get(id);callbacks.delete(id);f(time)}}};
 const finished=vm.runInNewContext(live,{requestAnimationFrame:f=>{callbacks.set(++seq,f);return seq},cancelAnimationFrame:id=>{callbacks.delete(id)},console:{log:(...args)=>logs.push(args)}});
 runFrame(100);assert.equal(callbacks.size,1);runFrame(116);await finished;
 assert.equal(callbacks.size,0);assert.deepEqual(logs,[[true],[true],[2,true,true]]);
});
test('REF-2.3.3 fixed elapsed time computes clamped positions',()=>{
 const logs=[];vm.runInNewContext(fixed,{console:{log:x=>logs.push(x)}});
 assert.deepEqual(logs,[0,30,60,120,120]);
});

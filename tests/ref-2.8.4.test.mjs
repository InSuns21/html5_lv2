import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const [sample,timer]=blocks.filter(b=>b.type==='code').map(b=>b.code);
test('REF-2.8.4 covers the official detail and links the lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.4').map(d=>d.id).sort());
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-32'));
 new vm.Script(sample);new vm.Script(timer);
});
test('REF-2.8.4 reads initial state, responds to event and removes listener',()=>{
 for(const state of ['visible','hidden']){
  const document=Object.assign(new EventTarget(),{visibilityState:state,hidden:state==='hidden'});
  const logs=[];
  vm.runInNewContext(sample,{document,Event,console:{log:(...args)=>logs.push(args)}});
  document.dispatchEvent(new Event('visibilitychange'));
  assert.deepEqual(logs,[[state,state==='hidden'],[state,state==='hidden']]);
 }
});
test('REF-2.8.4 timer lifecycle has no duplicates and cleans up',()=>{
 for(const initial of [false,true]){
  const document=Object.assign(new EventTarget(),{hidden:initial});
  let seq=0;const active=new Set();
  const ctx={document,console:{log(){}},setInterval:()=>{active.add(++seq);return seq},clearInterval:id=>active.delete(id)};
  const cleanup=vm.runInNewContext(timer+'\nstopUpdates;',ctx);
  const change=hidden=>{document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'))};
  assert.equal(active.size,initial?0:1);
  change(false);change(false);assert.equal(active.size,1);
  change(true);change(true);assert.equal(active.size,0);
  change(false);assert.equal(active.size,1);
  cleanup();assert.equal(active.size,0);
  change(false);assert.equal(active.size,0);
 }
});

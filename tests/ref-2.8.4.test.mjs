import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.8.4-'+id);
const sample=by('synthetic').example.code,timer=by('update-control').example.code;
test('REF-2.8.4 covers the official detail and links the lab',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.8.4-s'+n));
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.8.4').map(d=>d.id).sort());
 assert.equal(by('hidden').value.type,'boolean');
 assert.equal(by('visibilityState').value.readOnly,true);
 assert.equal(by('event').event.target,'Document');
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-32');}
 for(const d of detail.items.filter(d=>d.scope==='2.8.4'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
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

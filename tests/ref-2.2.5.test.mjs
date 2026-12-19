import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.5.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.2.5-'+id);
test('REF-2.2.5 v2 coverage, old anchors, types and syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5,6].map(n=>'REF-2.2.5-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.2.5').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.2.5'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-17');}
 assert.equal(by('go').parameters[0].defaultValue,'0');
 assert.equal(by('length').value.readOnly,true);
 assert.equal(by('href').value.readOnly,false);
 for(const key of ['push-state','replace-state']){
  assert.equal(by(key).returns.type,'undefined');
  assert.deepEqual(by(key).parameters.map(p=>p.required),[true,true,false]);
  assert.deepEqual(by(key).exceptions.map(e=>e.name),['SecurityError','DataCloneError']);
 }
 assert.equal(by('popstate').event.target,'Window');
});
test('REF-2.2.5 URL components and structured clone invariants',()=>{
 const u=new URL('https://example.test:8443/items?q=7#top');
 for(const key of ['href','protocol','host','hostname','port','pathname','search','hash'])assert.equal(by(key).value.description,'例: '+u[key]);
 assert.equal(new URL('https://example.test:443/').port,'');
 const state={step:1};const copy=structuredClone(state);state.step=2;
 assert.equal(copy.step,1);assert.throws(()=>structuredClone(()=>{}),{name:'DataCloneError'});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.5.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const find=name=>items.find(i=>i.id==='REF-2.8.5-'+name);
const codes=['fixed','navigation-measurement','action-measurement','resource-measurement'].map(name=>find(name).example);
test('REF-2.8.5 all four details, legacy names, syntax and lab',()=>{
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.5').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>['2.8.5-network','2.8.5-document'].includes(d.id)))for(const term of d.terms)assert.ok(text.includes(term),term);
 assert.equal(codes.length,4);for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-32');}
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(n=>'REF-2.8.5-s'+n));
 for(const d of detail.items.filter(d=>d.scope==='2.8.5'))for(const term of d.terms)assert.ok(items.some(i=>[i.name,...i.aliases].some(n=>n.includes(term))),term);
 for(const i of items){if(i.kind==='property')assert.equal(i.value.readOnly,true);if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-32');}}
});
test('REF-2.8.5 exact fixed timing differences',()=>{
 const logs=[];vm.runInNewContext(codes[0].code,{console:{log:(...args)=>logs.push(args)}});
 assert.deepEqual(logs,[[15],[35,25],[80,40],[5,304]]);
});

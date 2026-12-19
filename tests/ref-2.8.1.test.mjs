import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.8.1-'+id);
test('REF-2.8.1 v2 official coverage, old anchors, dictionary and examples',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(n=>'REF-2.8.1-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.8.1').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>d.scope==='2.8.1'))for(const term of d.terms)assert.ok(text.includes(term.replace(/\(\)$/,'')),term);
 assert.equal(by('constructor').returns.type,'Worker');
 assert.equal(by('post-message').returns.type,'undefined');
 assert.equal(by('post-message').parameters[1].required,false);
 assert.equal(by('post-message').exceptions[0].name,'DataCloneError');
 assert.equal(by('error-lineno').value.readOnly,true);
 assert.equal(by('clone').parameters,undefined);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-31');}
});
test('REF-2.8.1 structured clone and transfer invariants',()=>{
 const obj={x:5};const copy=structuredClone(obj);obj.x=99;copy.x++;
 assert.equal(copy.x,6);assert.notEqual(obj,copy);
 const buffer=new Uint8Array([7,8,9]).buffer;
 const received=structuredClone(buffer,{transfer:[buffer]});
 assert.equal(buffer.byteLength,0);assert.deepEqual([...new Uint8Array(received)],[7,8,9]);
 assert.throws(()=>structuredClone(()=>1),{name:'DataCloneError'});
});

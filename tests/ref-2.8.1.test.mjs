import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples as dayExamples} from './fixtures/day-31.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.8.1 official coverage, code parity, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.1').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>d.scope==='2.8.1'))for(const term of d.terms)assert.ok(text.includes(term.replace(/\(\)$/,'')),term);
 assert.deepEqual(codes.map(b=>b.code),dayExamples);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-31');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-31'));
});
test('REF-2.8.1 structured clone and transfer invariants',()=>{
 const obj={x:5};const copy=structuredClone(obj);obj.x=99;copy.x++;
 assert.equal(copy.x,6);assert.notEqual(obj,copy);
 const buffer=new Uint8Array([7,8,9]).buffer;
 const received=structuredClone(buffer,{transfer:[buffer]});
 assert.equal(buffer.byteLength,0);assert.deepEqual([...new Uint8Array(received)],[7,8,9]);
 assert.throws(()=>structuredClone(()=>1),{name:'DataCloneError'});
});

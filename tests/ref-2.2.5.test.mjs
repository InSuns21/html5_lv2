import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples,expected} from './fixtures/day-17.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.5.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.2.5 scope, code parity and syntax',()=>{
assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.2.5').map(d=>d.id).sort());
for(const d of detail.items.filter(d=>d.scope==='2.2.5'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
assert.deepEqual(codes.map(b=>b.code),examples);for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-17');}assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-17'));
const logs=[];vm.runInNewContext(codes[0].code,{URL,console:{log:v=>logs.push(String(v))}});assert.deepEqual(logs,expected[0]);
});

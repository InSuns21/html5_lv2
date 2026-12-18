import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples as dayExamples} from './fixtures/day-28.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.6.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.6.1 official coverage, source parity, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.6.1').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>d.scope==='2.6.1'))for(const term of d.terms)assert.ok(text.includes(term.replace(/\(\)$/,'')),term);
 assert.deepEqual(codes.map(b=>b.code),dayExamples);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-28');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-28'));
 assert.equal(Buffer.byteLength('地図','utf8'),6);
 assert.equal(Buffer.byteLength('あ'.repeat(42),'utf8'),126);
});

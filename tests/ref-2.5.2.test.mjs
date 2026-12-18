import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {examples} from './fixtures/day-24.mjs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.5.2.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.2');
const blocks=doc.sections.flatMap(s=>s.blocks);
test('REF-2.5.2 all scope details, terms, code parity and syntax',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),scope.map(d=>d.id).sort());
 for(const d of scope)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 const codes=blocks.filter(b=>b.type==='code');
 assert.deepEqual(codes.map(b=>b.code),examples);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-24');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-24'));
});

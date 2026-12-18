import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.4.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
test('REF-2.2.4 covers assigned details and links verified lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.2.4').map(d=>d.id).sort());
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-12'));
});
test('REF-2.2.4 compiles all three independent scripts; DOM semantics are tested in browser',()=>{
 const examples=blocks.filter(b=>b.type==='code').map(b=>b.code);
 assert.equal(examples.length,3);
 for(const code of examples)new vm.Script(code);
});

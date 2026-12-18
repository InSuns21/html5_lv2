import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.6.3.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
test('REF-2.6.3 scope, syntax and lab association',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),scope.items.filter(d=>d.scope==='2.6.3').map(d=>d.id).sort());
 const codes=blocks.filter(b=>b.type==='code');assert.equal(codes.length,1);new vm.Script(codes[0].code);
 assert.equal(codes[0].labId,'LAB-29');assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-29'));
});

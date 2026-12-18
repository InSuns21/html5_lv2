import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.3.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
test('REF-2.3.2 official details, terminology, code and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.3.2').map(d=>d.id).sort());
 for(const term of ['SVG','XML','vector graphics','Canvas'])assert.ok(JSON.stringify(doc).includes(term),term);
 const codes=blocks.filter(b=>b.type==='code');assert.equal(codes.length,3);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-21');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-21'));
});

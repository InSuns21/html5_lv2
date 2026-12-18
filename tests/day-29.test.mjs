import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-29.mjs';
test('DAY-29 syntax and SSE scope coverage',()=>{
 assert.equal(examples.length,expected.length);assert.equal(examples.length,3);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const details=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['connection','format'])assert.ok(details.has('2.6.3-'+id));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-23.mjs';
test('DAY-23 syntax, expected output and scope coverage',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const details=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['lifetime','crud','events','security'])assert.ok(details.has('2.5.1-'+id));
});

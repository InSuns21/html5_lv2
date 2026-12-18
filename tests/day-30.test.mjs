import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-30.mjs';
test('DAY-30 syntax and scope details',()=>{
 assert.equal(examples.length,5);assert.equal(examples.length,expected.length);
 for(const source of examples)new vm.Script(source);
 const details=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['2.7.1-request','2.7.1-coordinates','2.7.1-failure','2.7.2-orientation','2.7.2-motion'])assert.ok(details.has(id));
});

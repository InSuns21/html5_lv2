import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-12.mjs';
test('DAY-12 examples have valid classic syntax and independent expectations',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['2.2.4-selectors','2.2.4-results','2.2.2-forms'])assert.ok(ids.has(id));
 for(const log of expected)assert.ok(log.length>0);
});

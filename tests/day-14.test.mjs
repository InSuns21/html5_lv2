import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-14.mjs';
test('DAY-14 syntax and independent expected values',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ["2.2.1-load-order","2.2.1-form","2.2.1-keyboard","2.2.1-mouse","2.2.1-drag","2.2.1-touch","2.2.1-rotation"])assert.ok(ids.has(id));
 for(const log of expected)assert.ok(log.length>0);
});

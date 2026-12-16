import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-15.mjs';
test('DAY-15 syntax, expectations and assigned scope details',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const name of ['window','geometry','dialogs','navigation','timers','events'])assert.ok(ids.has('2.2.3-'+name));
});

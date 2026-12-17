import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-16.mjs';
test('DAY-16 syntax, URL comparison and scope details',()=>{
 assert.equal(examples.length,expected.length);
 for(const source of examples)new vm.Script(source);
 const logs=[];vm.runInNewContext(examples[0],{URL,console:{log:v=>logs.push(String(v))}});assert.deepEqual(logs,expected[0]);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));
 for(const id of ['2.2.3-messaging','2.9.1-origin'])assert.ok(ids.has(id));
});

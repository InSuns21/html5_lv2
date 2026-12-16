import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,nodeIndices,doc} from './fixtures/day-13.mjs';
test('DAY-13 examples and explicit expectations stay aligned',()=>{
 assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const source of examples)new vm.Script(source);
});
for(const i of nodeIndices)test('DAY-13 EventTarget subset '+(i+1),()=>{
 const logs=[];
 vm.runInNewContext(examples[i],{EventTarget,Event,AbortController,console:{log:v=>logs.push(String(v))}},{timeout:1000});
 assert.deepEqual(logs,expected[i]);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-02.mjs';
test('DAY-02 scope and stable sections',()=>{assert.equal(examples.length,expected.length);assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);const covered=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['2.1.1-values','2.1.1-special','2.1.2-bindings'])assert.ok(covered.has(id));});
for(const [i,source] of examples.entries())test('DAY-02 code '+(i+1),()=>{const logs=[];vm.runInNewContext(source,{console:{log:v=>logs.push(String(v))}},{timeout:1000});assert.deepEqual(logs,expected[i]);});

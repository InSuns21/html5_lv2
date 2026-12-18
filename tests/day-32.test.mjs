import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-32.mjs';
test('DAY-32 syntax and six scope details',()=>{assert.equal(examples.length,5);for(const source of examples)new vm.Script(source);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ["2.8.2-clock","2.8.4-visibility","2.8.5-legacy","2.8.5-network","2.8.5-document","2.8.5-action-resource"])assert.ok(ids.has(id));});
test('fixed network arithmetic',()=>{const logs=[];vm.runInNewContext(examples[2],{console:{log:(...a)=>logs.push(a.join(' '))}});assert.deepEqual(logs,['15','35 25','80 40']);});

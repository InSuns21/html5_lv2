import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {examples,expected,doc} from './fixtures/day-17.mjs';
test('DAY-17 syntax, URL parts and assigned scope details',()=>{assert.equal(examples.length,expected.length);for(const source of examples)new vm.Script(source);const logs=[];vm.runInNewContext(examples[0],{URL,console:{log:v=>logs.push(String(v))}});assert.deepEqual(logs,expected[0]);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['history','state','location-parts','location-nav'])assert.ok(ids.has('2.2.5-'+id));});

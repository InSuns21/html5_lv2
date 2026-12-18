import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-34.mjs';
test('DAY-34 syntax and scope',()=>{assert.equal(examples.length,expected.length);for(const source of examples)new vm.Script(source);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['origin','request','allow','expose'])assert.ok(ids.has('2.9.1-'+id));});
test('DAY-34 URL origin uses actual URL API',()=>{const logs=[];vm.runInNewContext(examples[0],{URL,console:{log:(...args)=>logs.push(args.map(String).join(' '))}});assert.deepEqual(logs,expected[0]);});

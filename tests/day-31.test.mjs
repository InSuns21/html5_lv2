import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-31.mjs';
test('DAY-31 syntax and official scope details',()=>{assert.equal(examples.length,5);assert.equal(examples.length,expected.length);for(const source of examples)new vm.Script(source);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['2.8.1-worker','2.8.1-messages','2.8.1-errors'])assert.ok(ids.has(id));});

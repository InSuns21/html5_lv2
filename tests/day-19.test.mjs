import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-19.mjs';
test('DAY-19 code syntax and scope coverage',()=>{assert.equal(examples.length,6);for(const code of examples)new vm.Script(code);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['context','paths','rectangles','curves','text'])assert.ok(ids.has('2.3.1-'+id));});

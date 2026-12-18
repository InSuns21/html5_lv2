import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-20.mjs';
test('DAY-20 code syntax and scope coverage',()=>{assert.equal(examples.length,7);for(const code of examples)new vm.Script(code);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['context','state','transform','composite','pixels'])assert.ok(ids.has('2.3.1-'+id));});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-21.mjs';
test('DAY-21 examples and scope coverage',()=>{assert.equal(examples.length,6);for(const code of examples)new vm.Script(code);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds)));for(const id of ['2.3.2-svg','2.3.2-compare','2.3.3-frame','2.3.3-cancel'])assert.ok(ids.has(id));});

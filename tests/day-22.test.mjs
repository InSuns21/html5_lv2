import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-22.mjs';
test('DAY-22 examples and scope coverage',()=>{
 assert.equal(examples.length,4);
 for(const code of examples)new vm.Script(code);
 const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds)));
 for(const id of ['2.4.1-playback','2.4.1-loading','2.4.1-events','2.4.1-video-canvas'])assert.ok(ids.has(id));
});

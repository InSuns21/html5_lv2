import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-01.mjs';
test('DAY-01 diagnostic sections and source syntax',()=>{
 assert.equal(examples.length,4);assert.equal(examples.length,expected.length);
 assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);
 for(const html of examples){assert.match(html,/^<!doctype html>/);for(const m of html.matchAll(/<script(?: type="module")?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);}
 for(const id of ['DAY-01-s6','DAY-01-s7'])assert.equal(doc.sections.find(s=>s.id===id).blocks.find(b=>b.type==='table').rows.length,9);
 assert.deepEqual(doc.prerequisites,[]);
});

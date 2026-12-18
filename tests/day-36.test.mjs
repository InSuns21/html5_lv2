import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,expected} from './fixtures/day-36.mjs';
test('DAY-36 cumulative review, code syntax and coverage',()=>{assert.equal(examples.length,4);assert.equal(examples.length,expected.length);for(const html of examples){assert.match(html,/^<!doctype html>/);for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);}const rows=doc.sections.at(-1).blocks.find(b=>b.type==='table').rows;assert.equal(rows.length,9);assert.equal(rows.reduce((n,r)=>n+Number(r[1]),0),136);assert.equal(new Set(doc.sections.map(s=>s.id)).size,doc.sections.length);});

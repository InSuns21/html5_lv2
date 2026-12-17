import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples} from './fixtures/day-18.mjs';
test('DAY-18 source syntax, official coverage and independent calculation',()=>{assert.equal(examples.length,6);for(const code of examples)new vm.Script(code);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['2.2.6-console','2.2.6-profiling','2.2.1-registration','2.2.1-propagation','2.2.1-mouse'])assert.ok(ids.has(id));for(const supported of [false,true]){const calls=[];const console={log:v=>calls.push(['log',v]),...(supported?{profile:v=>calls.push(['start',v]),profileEnd:v=>calls.push(['end',v])}:{})};vm.runInNewContext(examples[5],{console});assert.deepEqual(calls,supported?[['start','sum'],['log',500500],['end','sum']]:[['log',500500]]);}});

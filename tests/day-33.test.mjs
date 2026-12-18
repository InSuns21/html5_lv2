import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {doc,examples,historicalExpected} from './fixtures/day-33.mjs';
test('DAY-33 syntax, scope and legacy boundaries',()=>{assert.equal(examples.length,5);for(const c of examples)new vm.Script(c);const ids=new Set(doc.sections.flatMap(s=>s.blocks.flatMap(b=>b.scopeDetailIds||[])));for(const id of ['2.8.3-appcache','2.8.3-state','2.8.3-events','2.8.3-online'])assert.ok(ids.has(id));assert.ok(doc.sections.some(s=>s.title.includes('補足')));assert.ok(doc.sections[2].blocks.find(b=>b.type==='table').rows.some(r=>r[0]==='OBSOLETE'&&r[1]==='5'));});
test('DAY-33 historical models produce independent fixed outcomes',()=>{for(const [i,expected] of historicalExpected.entries()){const logs=[];vm.runInNewContext(examples[i],{console:{log:(...a)=>logs.push(a.join(' '))}});assert.deepEqual(logs,expected);}});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const [live,fixed]=blocks.filter(b=>b.type==='code').map(b=>b.code);
function run(code,p){const logs=[];vm.runInNewContext(code,{performance:p,console:{log:(...args)=>logs.push(args)}});return logs;}
test('REF-2.8.2 detail coverage, lab and code syntax',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.2').map(d=>d.id).sort());
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-32'));
 new vm.Script(live);new vm.Script(fixed);
});
test('REF-2.8.2 checks real Node clock and coarse zero difference',()=>{
 assert.deepEqual(run(live,performance),[[500500,'number',true,true]]);
 assert.deepEqual(run(live,{now:()=>123.5}),[[500500,'number',true,true]]);
});
test('REF-2.8.2 fixed origin arithmetic distinguishes relative and aligned values',()=>{
 assert.deepEqual(run(fixed,performance),[[-169.75],[30.25]]);
});

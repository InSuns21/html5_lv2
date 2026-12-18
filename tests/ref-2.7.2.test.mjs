import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.7.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.7.2 coverage, names, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.7.2').map(d=>d.id).sort());
 for(const term of ['deviceorientation','DeviceOrientationEvent','devicemotion','DeviceMotionEvent','DeviceAcceleration','DeviceRotationRate'])assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(codes.length,3);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-30');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-30'));
});
test('REF-2.7.2 heading rejects relative, absent and tilted readings',()=>{
 const logs=[];vm.runInNewContext(codes[0].code,{console:{log:(...args)=>logs.push(args)}});
 assert.deepEqual(logs,[[270],[0],[null],[null],[null]]);
});

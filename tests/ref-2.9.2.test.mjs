import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.9.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
export const example=doc.sections.flatMap(s=>s.blocks).find(b=>b.type==='code').code;
test('REF-2.9.2 covers every assigned detail and uses the verified lab',()=>{
 const blocks=doc.sections.flatMap(s=>s.blocks);
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.9.2').map(d=>d.id).sort());
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-35'));
 new vm.Script(example);
});
test('REF-2.9.2 code observes the supplied environment without requesting permission',()=>{
 for(const secure of [true,false]){
  const logs=[];
  vm.runInNewContext(example,{isSecureContext:secure,crypto:secure?webcrypto:{getRandomValues(){}},console:{log:v=>logs.push(v)}});
  assert.deepEqual(logs,[secure,secure?'object':'undefined','function']);
 }
});

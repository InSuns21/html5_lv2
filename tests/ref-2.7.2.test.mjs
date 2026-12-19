import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.7.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const byId=id=>items.find(i=>i.id==='REF-2.7.2-'+id);
test('REF-2.7.2 coverage, old anchors, contracts and syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(i=>'REF-2.7.2-s'+i));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.7.2').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.7.2'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-30');}
 assert.equal(byId('alpha').value.type,'double | null');
 assert.equal(byId('orientation-event').event.type,'DeviceOrientationEvent');
 assert.equal(byId('motion-event').event.type,'DeviceMotionEvent');
 assert.equal(byId('orientation-permission').parameters[0].defaultValue,'false');
 assert.equal(byId('motion-permission').returns.type,'Promise<PermissionState>');
});
test('REF-2.7.2 heading rejects relative, absent and tilted readings',()=>{
 const logs=[];vm.runInNewContext(byId('heading').example.code,{console:{log:(...args)=>logs.push(args)}});
 assert.deepEqual(logs,[[270],[0],[null],[null],[null]]);
});

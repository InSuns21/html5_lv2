import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const find=name=>items.find(i=>i.id==='REF-2.8.2-'+name);
const [live,fixed]=['elapsed','alignment'].map(name=>find(name).example.code);
function run(code,p){const logs=[];vm.runInNewContext(code,{performance:p,console:{log:(...args)=>logs.push(args)}});return logs;}
test('REF-2.8.2 detail coverage, lab and code syntax',()=>{
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.2').map(d=>d.id).sort());
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.8.2-s'+n));
 assert.equal(find('now').returns.type,'DOMHighResTimeStamp');
 assert.deepEqual(find('now').parameters,[]);
 assert.equal(find('timeOrigin').value.readOnly,true);
 for(const i of items)if(i.example){assert.equal(i.example.labId,'LAB-32');new vm.Script(i.example.code);}
 for(const d of detail.items.filter(d=>d.scope==='2.8.2'))for(const term of d.terms)assert.ok(items.some(i=>[i.name,...i.aliases].some(n=>n.includes(term))),term);
});
test('REF-2.8.2 checks real Node clock and coarse zero difference',()=>{
 assert.deepEqual(run(live,performance),[[500500,'number',true,true]]);
 assert.deepEqual(run(live,{now:()=>123.5}),[[500500,'number',true,true]]);
});
test('REF-2.8.2 fixed origin arithmetic distinguishes relative and aligned values',()=>{
 assert.deepEqual(run(fixed,performance),[[-169.75],[30.25]]);
});

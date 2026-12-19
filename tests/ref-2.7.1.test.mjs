import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.7.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.7.1-'+id);
const codes=['get-current-position','watch-position','error-code'].map(id=>item(id).example);
test('REF-2.7.1 official detail IDs, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.7.1').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>d.scope==='2.7.1'))for(const term of d.terms)assert.ok(text.includes(term.replace(/\(\)$/,'')),term);
 assert.equal(codes.length,3);
 assert.equal(doc.referenceVersion,2);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(n=>'REF-2.7.1-s'+n));
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-30'));assert.ok(i.relatedIds.includes('LAB-30'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-30');}}
 assert.equal(item('get-current-position').returns.type,'undefined');
 assert.equal(item('watch-position').returns.type,'long');
 assert.equal(item('clear-watch').returns.type,'undefined');
 assert.deepEqual(item('get-current-position').parameters.map(p=>p.required),[true,false,false]);
 for(const name of ['altitude','altitudeAccuracy','heading','speed'])assert.equal(item(name).value.type,'double | null');
 for(const name of ['latitude','longitude','accuracy'])assert.equal(item(name).value.type,'double');
});
test('REF-2.7.1 callback contract and monitor cleanup with simulated API',async()=>{
 const logs=[];const run=(i,geolocation)=>vm.runInNewContext(codes[i].code,{navigator:{geolocation},console:{log:(...a)=>logs.push(a)},Promise});
 const position={coords:{latitude:35.5,longitude:139.5,accuracy:12}};
 await run(0,{getCurrentPosition(success){queueMicrotask(()=>success(position));}});
 assert.deepEqual(logs.splice(0),[[true],[35.5,139.5,12]]);
 const cleared=[];
 await run(1,{watchPosition(success){queueMicrotask(()=>success(position));return 7;},clearWatch(id){cleared.push(id);}});
 assert.deepEqual(logs.splice(0),[['number'],[35.5]]);assert.deepEqual(cleared,[7]);
 await assert.rejects(run(1,{watchPosition(_,error){queueMicrotask(()=>error(new Error('unavailable')));return 8;},clearWatch(id){cleared.push(id);}}),/unavailable/);
 assert.deepEqual(cleared,[7,8]);logs.length=0;
 for(const code of [1,2,3]){await run(2,{getCurrentPosition(_,error){queueMicrotask(()=>error({code}));}});assert.deepEqual(logs.splice(0),[[code]]);}
});

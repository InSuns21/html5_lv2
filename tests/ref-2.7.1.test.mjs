import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.7.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const blocks=doc.sections.flatMap(s=>s.blocks);
const codes=blocks.filter(b=>b.type==='code');
test('REF-2.7.1 official detail IDs, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(blocks.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.7.1').map(d=>d.id).sort());
 const text=JSON.stringify(doc);
 for(const d of detail.items.filter(d=>d.scope==='2.7.1'))for(const term of d.terms)assert.ok(text.includes(term.replace(/\(\)$/,'')),term);
 assert.equal(codes.length,3);
 for(const b of codes){new vm.Script(b.code);assert.equal(b.labId,'LAB-30');}
 assert.ok(blocks.some(b=>b.type==='labLink'&&b.labId==='LAB-30'));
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

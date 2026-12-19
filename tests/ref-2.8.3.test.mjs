import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.8.3.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const find=name=>items.find(i=>i.id==='REF-2.8.3-'+name);
const codes=['actions','event-traces','onLine','probe'].map(name=>find(name).example);
test('REF-2.8.3 official detail, terminology, syntax and lab',()=>{
 assert.deepEqual([...new Set(items.flatMap(b=>b.scopeDetailIds??[]))].sort(),detail.items.filter(d=>d.scope==='2.8.3').map(d=>d.id).sort());
 for(const term of ['ApplicationCache','status','update()','swapCache()','checking','error','noupdate','downloading','progress','updateready','cached','obsolete','Navigator','onLine'])assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4].map(n=>'REF-2.8.3-s'+n));
 assert.equal(find('status').value.readOnly,true);assert.equal(find('onLine').value.type,'boolean');
 assert.equal(find('progress').event.type,'ProgressEvent');
 assert.equal(find('update').exceptions[0].name,'InvalidStateError');
 assert.equal(find('swap').exceptions[0].name,'InvalidStateError');
 for(const i of items)if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-33');}
 for(const d of detail.items.filter(d=>d.scope==='2.8.3'))for(const term of d.terms)assert.ok(items.some(i=>[i.name,...i.aliases].some(n=>n.includes(term))),term);
});
test('REF-2.8.3 historical fixed models, not a live AppCache implementation',()=>{
 const expected=[
 ['start-background-update switch','InvalidStateError detach','start-background-update InvalidStateError','InvalidStateError InvalidStateError'],
 ['initial first','unchanged keep','update new-ready','missing obsolete','failed failed']
 ];
 for(let i=0;i<2;i++){const logs=[];vm.runInNewContext(codes[i].code,{console:{log:(...args)=>logs.push(args.join(' '))}});assert.deepEqual(logs,expected[i]);}
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.6.2.json',import.meta.url),'utf8'));
const scope=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.6.2');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.6.2-'+id);
test('REF-2.6.2 v2 official details, contracts, syntax and old anchors',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5,6].map(n=>'REF-2.6.2-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),scope.map(d=>d.id).sort());
 for(const d of scope)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-27'));assert.ok(i.relatedIds.includes('LAB-27'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-27');}}
 assert.equal(item('open').parameters[2].defaultValue,'true');
 assert.equal(item('send').parameters[0].defaultValue,'null');
 assert.equal(item('get-response-header').returns.type,'ByteString | null');
 assert.equal(item('response-type').value.readOnly,false);
 assert.equal(item('with-credentials').value.readOnly,false);
 assert.equal(item('readystatechange').event.type,'Event');
 for(const n of ['loadstart','progress','load','error','abort','timeout','loadend'])assert.ok(item('event-'+n).aliases.includes('on'+n));
});

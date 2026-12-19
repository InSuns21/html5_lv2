import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.9.2.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.9.2-'+id);
export const example=item('feature-detection').example.code;
test('REF-2.9.2 v2 dictionary covers all details and preserves anchors',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(n=>'REF-2.9.2-s'+n));
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.9.2').map(d=>d.id).sort());
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-35'));assert.ok(i.relatedIds.includes('LAB-35'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-35');}}
 assert.equal(item('secure-context').value.type,'boolean');
 assert.equal(item('secure-context').value.readOnly,true);
 assert.equal(item('subtle').value.type,'SubtleCrypto');
 assert.match(item('upgradeable').constraints.join(' '),/HTTPに戻りません/);
 assert.match(item('blockable').constraints.join(' '),/srcset/);
});
test('REF-2.9.2 examples observe the supplied environment without requesting permission',()=>{
 for(const secure of [true,false]){
  const context={isSecureContext:secure,crypto:secure?webcrypto:{getRandomValues(){}}};
  for(const [code,expected] of [[example,[secure,secure?'object':'undefined','function']],[item('secure-context').example.code,[secure]],[item('subtle').example.code,[secure?'object':'undefined']]]){
   const logs=[];vm.runInNewContext(code,{...context,console:{log:v=>logs.push(v)}});assert.deepEqual(logs,expected);
  }
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.6.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.6');
const items=doc.sections.flatMap(s=>s.items);
const get=slug=>items.find(i=>i.id==='REF-2.2.6-'+slug);
test('REF-2.2.6 official items, standard/nonstandard contract and example syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.deepEqual(items.filter(i=>i.kind==='method'&&!i.tags?.includes('supplement')).map(i=>i.name),['console.log()','console.debug()','console.info()','console.warn()','console.error()','console.assert()','console.trace()','console.dirxml()','console.profile()','console.profileEnd()']);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-18')&&i.relatedIds.includes('LAB-18'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-18');}if(i.kind==='method')assert.equal(i.returns.type,'undefined');}
 assert.equal(get('assert').parameters[0].defaultValue,'false');assert.equal(get('assert').parameters[0].required,false);
 for(const slug of ['profile','profileEnd'])assert.deepEqual(get(slug).tags,['environment-dependent']);
});
test('REF-2.2.6 guarded profile examples preserve matched cleanup in supported and unsupported environments',()=>{
 for(const slug of ['profile','profileEnd']){
  for(const supported of [false,true]){
   const calls=[];const console={log:()=>{},...(supported?{profile:n=>calls.push(['start',n]),profileEnd:n=>calls.push(['end',n])}:{})};
   vm.runInNewContext(get(slug).example.code,{console});
   if(supported){assert.equal(calls.length,2);assert.equal(calls[0][0],'start');assert.equal(calls[1][0],'end');assert.equal(calls[0][1],calls[1][1]);}else assert.deepEqual(calls,[]);
  }
 }
});

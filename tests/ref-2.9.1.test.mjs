import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.9.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.9.1');
const items=doc.sections.flatMap(s=>s.items);
test('REF-2.9.1 v2 official details, headers, example syntax and related IDs',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 const headers=items.filter(i=>i.kind==='header');
 assert.deepEqual(headers.map(i=>i.name),["Origin","Access-Control-Request-Method","Access-Control-Request-Headers","Access-Control-Allow-Origin","Access-Control-Allow-Methods","Access-Control-Allow-Headers","Access-Control-Max-Age","Vary: Origin","Access-Control-Expose-Headers","Access-Control-Allow-Credentials"]);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-34')&&i.relatedIds.includes('LAB-34'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-34');}}
 const get=items.find(i=>i.name==='Headers.get()');assert.equal(get.returns.type,'ByteString | null');
 assert.equal(items.find(i=>i.name==='Request.credentials').value.readOnly,true);
 assert.equal(items.find(i=>i.name==='XMLHttpRequest.withCredentials').value.readOnly,false);
});
test('REF-2.9.1 runtime URL, Headers and Request contracts',()=>{
 const a=new URL('https://app.example.test/a');assert.equal(a.origin,'https://app.example.test');
 assert.equal(new URL('https://app.example.test:443/b').origin,a.origin);assert.notEqual(new URL('https://app.example.test:444/b').origin,a.origin);
 assert.equal(new URL('data:text/plain,a').origin,'null');
 const h=new Headers({'X-Quota':'7'});assert.equal(h.get('x-quota'),'7');assert.equal(h.get('X-Missing'),null);assert.throws(()=>h.get('invalid name'),TypeError);
 assert.equal(new Request('https://example.test/').credentials,'same-origin');assert.equal(new Request('https://example.test/',{credentials:'include'}).credentials,'include');
});

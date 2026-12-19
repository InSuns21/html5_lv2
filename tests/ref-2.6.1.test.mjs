import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.6.1.json',import.meta.url),'utf8'));
const detail=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const by=id=>items.find(i=>i.id==='REF-2.6.1-'+id);
test('REF-2.6.1 dictionary scope, stable anchors, signature and examples',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual(doc.sections.map(s=>s.id),[1,2,3,4,5].map(n=>'REF-2.6.1-s'+n));
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),detail.items.filter(d=>d.scope==='2.6.1').map(d=>d.id).sort());
 for(const d of detail.items.filter(d=>d.scope==='2.6.1'))for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(by('constructor').returns.type,'WebSocket');
 assert.equal(by('constructor').parameters[1].required,false);
 assert.equal(by('send').returns.type,'undefined');
 assert.equal(by('send').exceptions[0].name,'InvalidStateError');
 assert.deepEqual(by('close').exceptions.map(e=>e.name),['InvalidAccessError','SyntaxError']);
 assert.equal(by('binary-type').value.readOnly,false);
 assert.equal(by('ready-state').value.readOnly,true);
 for(const [i,n] of ['connecting','open','closing','closed'].entries())assert.equal(by('constant-'+n).value.description,String(i));
 for(const i of items.filter(i=>i.example)){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-28');}
 assert.equal(Buffer.byteLength('地図','utf8'),6);
 assert.equal(Buffer.byteLength('あ'.repeat(41),'utf8'),123);
 assert.equal(Buffer.byteLength('あ'.repeat(42),'utf8'),126);
});

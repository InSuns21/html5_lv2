import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.3.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(i=>i.scope==='2.3.1');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.3.1-'+id);
test('Canvas dictionary covers official details and terms, with executable syntax',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(i=>i.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(items.filter(i=>i.scopeDetailIds.includes(d.id))).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('CHEAT-2.3.1'));if(i.example)new vm.Script(i.example.code);}
 assert.equal(item('arc').exceptions[0].name,'IndexSizeError');
 assert.equal(item('measure-text').returns.type,'TextMetrics');
 assert.ok(item('get-image-data').exceptions.some(e=>e.name==='SecurityError'));
 assert.equal(item('image-data-array').value.readOnly,true);
});

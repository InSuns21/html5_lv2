import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.2.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(i=>i.scope==='2.2.1');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.2.1-'+id);
test('event dictionary covers each official detail and term, with unique item and source IDs',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(i=>i.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(items.filter(i=>i.scopeDetailIds.includes(d.id))).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 for(const i of items){assert.ok(i.relatedIds.includes('CHEAT-2.2.1'));if(i.example)new vm.Script(i.example.code);}
 assert.equal(item('dispatch-event').returns.type,'boolean');
 assert.equal(item('dispatch-event').exceptions[0].name,'InvalidStateError');
 assert.equal(item('remove-event-listener').parameters[2].required,false);
 for(const id of ['forminput','formchange','mousewheel','orientationchange']){assert.ok(item(id).tags.includes('legacy'));assert.equal(item(id).example,undefined);}
 assert.ok(item('keypress').tags.includes('deprecated'));
});

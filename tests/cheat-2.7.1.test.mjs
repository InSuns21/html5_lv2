import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.7.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.7.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["geolocation","getCurrentPosition()","undefined","watchPosition()","監視ID","clearWatch()","PositionCallback","PositionErrorCallback","coords","latitude","longitude","accuracy","altitude","altitudeAccuracy","heading","speed","18","null","timestamp","enableHighAccuracy","maximumAge","60","timeout","HTTPS","code","1","2","3","message"];
test('CHEAT-2.7.1 scope and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-30','REF-2.7.1']);assert.equal(h.labId,'LAB-30');}
 assert.equal(Number(holes[16].answer),5*3.6);
 assert.equal(Number(holes[21].answer),60000/1000);
});

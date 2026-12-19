import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.7.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.7.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["deviceorientation","DeviceOrientationEvent","alpha","beta","gamma","null","absolute","270","限りません","deviceorientationabsolute","devicemotion","DeviceMotionEvent","acceleration","accelerationIncludingGravity","m/s²","rotationRate","度/s","interval","50","null","HTTPS","requestPermission()","granted","false","removeEventListener()"];
test('CHEAT-2.7.2 scope and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-30','REF-2.7.2']);assert.equal(h.labId,'LAB-30');}
 assert.equal(Number(holes[7].answer),(360-90)%360);
 assert.equal(Number(holes[18].answer),1000/20);
});

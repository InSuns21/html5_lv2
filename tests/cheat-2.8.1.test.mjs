import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.8.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.8.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["Worker","classic","undefined","self","terminate()","close()","postMessage()","undefined","onmessage","data","postMessage()","structured clone","5","transferable","0","buffer","3","SharedArrayBuffer","DataCloneError","onerror","ErrorEvent","message","filename","lineno","捕捉できません","preventDefault()"];
test('CHEAT-2.8.1 scope and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-31','REF-2.8.1']);assert.equal(h.labId,'LAB-31');}
 const original={x:5};const copied=structuredClone(original);original.x=9;assert.equal(String(copied.x),holes[12].answer);
 const buf=new Uint8Array([7,8,9]).buffer;const transferred=structuredClone(buf,{transfer:[buf]});assert.equal(String(buf.byteLength),holes[14].answer);assert.equal(String(transferred.byteLength),holes[16].answer);
 assert.throws(()=>structuredClone(()=>{}),{name:holes[18].answer});
});

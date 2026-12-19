import test from 'node:test';
import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.8.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.8.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answer=k=>holes.find(h=>h.id==='CHEAT-2.8.2-'+k).answer;
test('CHEAT-2.8.2 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["High Resolution Time","Performance","performance.now()","DOMHighResTimeStamp","ミリ秒","number","単調","Unixエポック","Date.now()","end - start","3.5","1.5","true","0","500500","true","timeOrigin","performance.timeOrigin","30.25","-169.75","誤り","navigationStart"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-32','REF-2.8.2']);assert.equal(h.labId,'LAB-32');}
});
test('CHEAT-2.8.2 calculation, actual and coarse clock',()=>{
 assert.equal(String(123.75-120.25),answer('h11'));
 assert.equal(String(1500/1000),answer('h12'));
 const calc=p=>{const s=p.now();const sum=Array.from({length:1000},(_,i)=>i+1).reduce((a,b)=>a+b,0);const e=p.now();return {sum,valid:Number.isFinite(e-s)&&e>=s,elapsed:e-s};};
 for(const p of [performance,{now:()=>120.25}]){const v=calc(p);assert.equal(String(v.sum),answer('h15'));assert.equal(String(v.valid),answer('h16'));}
 assert.equal(String(calc({now:()=>120.25}).elapsed),answer('h14'));
 assert.equal(String((100200+80.75)-(100000+250.5)),answer('h19'));
 assert.equal(String(80.75-250.5),answer('h20'));
});

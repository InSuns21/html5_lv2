import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.3.3.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.3.3');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.3 answers, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["Hz","16.7","8.3","requestAnimationFrame()","setInterval()","clearInterval()","処理落ち","停止","FrameRequestCallback","ミリ秒","予約ID","1","はい","次回以降の描画更新","120","240","20","min","50","clearRect()","cancelAnimationFrame()","undefined","いいえ","最新の予約ID","null","0"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-21','REF-2.3.3']);assert.equal(h.labId,'LAB-21');}
 assert.deepEqual([Math.round(10000/60)/10,Math.round(10000/120)/10,2*60,2*120,80*250/1000,Math.min(50,80*800/1000)].map(String),[2,3,15,16,17,19].map(i=>holes[i-1].answer));
});

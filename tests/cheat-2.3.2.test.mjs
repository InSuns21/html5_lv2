import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.3.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.3.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.3.2 answer contract, IDs, sources and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["XML","ベクターグラフィック","いいえ","rect","circle","path","fill","stroke","http://www.w3.org/2000/svg","createElementNS()","setAttribute()","はい","いいえ","viewBox","preserveAspectRatio","getBBox()","getBoundingClientRect()","20","40","20","SVG","いいえ","残る","clearRect()","はい","一概に決まらない","255","0"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.equal(h.prompt.split('［　］').length,2);assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-21','REF-2.3.2']);assert.equal(h.labId,'LAB-21');}
 assert.deepEqual([20,20*200/100,20*100/100].map(String),[18,19,20].map(i=>holes[i-1].answer));
});

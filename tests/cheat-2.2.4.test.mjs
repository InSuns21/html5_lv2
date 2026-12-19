import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.4.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.4');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.4 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["querySelector()","querySelectorAll()","#menu",".active","li.active","[data-state='open']","ul > li","ul li","h2 + p","h2 ~ p",",","A","3","1","2","null","0","SyntaxError","CSS.escape()","getElementById()","Element","NodeList","静的","length","null","HTMLCollection","ライブ","textContent","setAttribute()","createElement()","append()","remove()","add()","remove()","A!,B","A!,C","true","2","1","2"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-12','REF-2.2.4']);assert.equal(h.labId,'LAB-12');}
});

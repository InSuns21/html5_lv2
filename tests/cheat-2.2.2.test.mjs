import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.2 answer keys, stable IDs, scope and related labs',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["Document Object Model","document.getElementById","null","true","1","4","3","SPAN","前A後","hidden","true","削除","none","解除","innerHTML","textContent","0","1","北","false","XSS","createElement()","null","insertBefore","A,B,C","true","A,C,B","removeChild","null","NotFoundError","末尾","null","true","空文字列","setAttribute","false","createAttribute()","setAttributeNode","true","document.forms","elements","string","8","true","false","true","8","false","''","requestSubmit","スキップ","preventDefault","必要"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.2.2-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.2.2'));assert.ok(['LAB-11','LAB-12'].includes(h.labId));}
});

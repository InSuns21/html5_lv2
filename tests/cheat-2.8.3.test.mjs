import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.8.3.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.8.3');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.3 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["ApplicationCache","manifest","CACHE MANIFEST","text/cache-manifest","CACHE:","NETWORK:","FALLBACK:","マニフェスト","採用しない","Service Worker","applicationCache","status","0","1","2","3","4","5","update()","swapCache()","InvalidStateError","InvalidStateError","InvalidStateError","解除","checking","noupdate","downloading","progress","ファイル数","cached","updateready","obsolete","error","cached","updateready","noupdate","Navigator","onLine","boolean","false","誤り","offline","online","誤り","true","false","TypeError"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-33','REF-2.8.3']);assert.equal(h.labId,'LAB-33');}
});

test('CHEAT-2.8.3 historical states and event reading, not native AppCache',()=>{
 assert.deepEqual(holes.slice(12,18).map(h=>Number(h.answer)),[0,1,2,3,4,5]);
 const traces=[['checking','downloading','progress','cached'],['checking','downloading','progress','updateready'],['checking','noupdate']];
 assert.deepEqual(traces.map(x=>x.at(-1)),holes.slice(33,36).map(h=>h.answer));
});

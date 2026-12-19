import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.1 fixed answer keys, IDs, coverage and links',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["DOMContentLoaded","load","解析","addEventListener","removeEventListener","1","残る","7","dispatchEvent","false","capture","bubble","true","true","P,C,B","実行されない","preventDefault()","できない","false","focus","blur","input","change","contextmenu","select","invalid","submit","しない","keydown","keyup","非推奨","code","click","dblclick","離上","mousemove","退出","wheel","スクロール","dragstart","drag","退出","preventDefault()","drop","dragend","touchstart","touchmove","touchend","changedTouches","orientationchange","change"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.2.1-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.2.1'));assert.ok(['LAB-13','LAB-14'].includes(h.labId));}
});

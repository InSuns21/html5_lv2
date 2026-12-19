import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.9.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.9.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.9.2 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["HTTPS","TLS","SSL","盗聴","改変","証明書","誤り","Mixed Content","ブロック","ブロック","ブロック","ブロック","ブロック","HTTPS","HTTPS","同じではない","ブロック","ブロック","行われない","異なる","解除されない","Secure Contexts","isSecureContext","boolean","true","false","true","true","true","false","false","誤り","object","undefined","function","誤り","証明書","Mixed Content","権限"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-35','REF-2.9.2']);assert.equal(h.labId,'LAB-35');}
});

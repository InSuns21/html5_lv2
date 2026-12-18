import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.5.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.5.2 scope, terms, answers and stable links',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["構造化クローン","非同期","IDBFactory","open","upgradeneeded","deleteDatabase","IDBDatabase","version","objectStoreNames","createObjectStore","deleteObjectStore","close","VersionError","readyState","InvalidStateError","result","error","source","transaction","readonly","objectStore","add","put","get","second","ConstraintError","ReadOnlyError","complete","ロールバック"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const detail of details)for(const term of detail.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason.length>0);assert.deepEqual(h.relatedIds,['DAY-24','REF-2.5.2']);assert.equal(h.labId,'LAB-24');}
});

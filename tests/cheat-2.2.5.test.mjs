import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.5.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.5');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.5 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["History","length","back()","forward()","go()","-2","再読み込み","移動しない","pushState()","replaceState()","状態オブジェクト","state","1","1","2","変わらない","popstate","発火しない","1","0","1","SecurityError","DataCloneError","Location","https://example.test:8443/items?q=7#top","https:","example.test:8443","example.test","8443","/items","?q=7","#top","空文字列","空文字列","assign()","replace()","reload()","ナビゲーション","移動しない","A","誤り"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-17','REF-2.2.5']);assert.equal(h.labId,'LAB-17');}
});

test('CHEAT-2.2.5 URL decomposition and normalization',()=>{
 const u=new URL('https://example.test:8443/items?q=7#top');
 assert.deepEqual(['href','protocol','host','hostname','port','pathname','search','hash'].map(key=>u[key]),holes.slice(24,32).map(h=>h.answer));
 assert.equal(new URL('https://example.test:443/').port,'');
 const bare=new URL('https://example.test/');assert.deepEqual([bare.search,bare.hash],['','']);
});

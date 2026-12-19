import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.3.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.3');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.3 answer keys, stable IDs, seven details and related labs',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["document","true","true","/a","イベントハンドラ","TypeError","innerWidth","innerHeight","outerWidth","outerHeight","screenX","screenY","scrollX","scrollY","15","alert()","undefined","confirm()","true","false","prompt()","string","空文字列","null","open()","表示先","null","noopener","close()","closed","scrollTo()","scrollBy()","150","moveTo()","resizeTo()","postMessage()","送信先","破棄","message","MessageEvent","origin","source","data","1","DataCloneError","非同期","オリジン","setTimeout()","setInterval()","正の整数ID","ミリ秒","clearTimeout()","clearInterval()","A,B,M,C","即時実行","3","ミリ秒","load","resize","scroll","addEventListener()","removeEventListener()","1"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.2.3-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.2.3'));assert.ok(['LAB-15','LAB-16'].includes(h.labId));}
});

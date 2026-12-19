import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.4.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.4.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.4.1 official coverage and answer key',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["HTMLMediaElement","controls","autoplay","loop","paused","ended","currentTime","played","length","play()","Promise","pause()","true","false","NotAllowedError","いいえ","networkState","0, 1, 2, 3","readyState","0, 1, 2, 3, 4","HAVE_METADATA","HAVE_CURRENT_DATA","preload","load()","AbortError","いいえ","onplay","onplaying","ontimeupdate","onpause","onwaiting","onstalled","onended","onerror","onabort","error","中断、通信、デコード、非対応","timeupdate","drawImage()","HAVE_CURRENT_DATA","videoWidth, videoHeight","いいえ","制限"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-22','REF-2.4.1']);assert.equal(h.labId,'LAB-22');}
});

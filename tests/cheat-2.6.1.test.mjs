import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.6.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.6.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["WebSocket","SSE","wss:","url","ありません","readyState","0","1","2","3","onopen","onmessage","data","onerror","onclose","send()","InvalidStateError","送信されません","bufferedAmount","6","binaryType","Blob","ArrayBuffer","4,5,6","close()","1000","InvalidAccessError","123","SyntaxError","code","1006"];
test('CHEAT-2.6.1 complete scope, stable holes and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const detail of details)for(const term of detail.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason.length>0);assert.deepEqual(h.relatedIds,['DAY-28','REF-2.6.1']);assert.equal(h.labId,'LAB-28');}
});

test('CHEAT-2.6.1 UTF-8 byte lengths used by send and close',()=>{
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.6.1-'+k).answer;
 assert.equal(String(new TextEncoder().encode('地図').byteLength),answer('h20'));
 assert.equal(new TextEncoder().encode('あ'.repeat(41)).byteLength,Number(answer('h28')));
 assert.equal(new TextEncoder().encode('あ'.repeat(42)).byteLength,126);
});

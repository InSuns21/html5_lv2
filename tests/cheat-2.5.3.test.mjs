import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.5.3.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.3');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["FileList","multiple","length","item","null","できません","Blob","size","5","type","slice","3","1","空文字","name","lastModified","close()","lastModifiedDate","readAsText","AB","readAsArrayBuffer","2","readAsDataURL","data:text/plain;base64,QUI=","undefined","readyState","0","1","2","result","error","InvalidStateError","load","loadend","abort","null"];
test('CHEAT-2.5.3 complete scope, stable holes and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const detail of details)for(const term of detail.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason.length>0);assert.deepEqual(h.relatedIds,['DAY-25','REF-2.5.3']);assert.equal(h.labId,'LAB-25');}
});

test('CHEAT-2.5.3 synthetic File and Blob code reading in Node',async()=>{
 const f=new File(['AあB'],'note.txt',{type:'TEXT/PLAIN',lastModified:0});
 const answer=n=>holes.find(h=>h.id==='CHEAT-2.5.3-h'+String(n).padStart(2,'0')).answer;
 assert.ok(f instanceof Blob);
 assert.equal(String(f.size),answer(9));
 assert.equal(String(f.slice(1,4).size),answer(12));
 assert.equal(String(f.slice(-1).size),answer(13));
 assert.equal(f.slice(1,4).type,'');
 assert.equal(f.type,'text/plain');
 assert.equal(f.lastModified,0);
 assert.equal(await f.slice(1,4).text(),'あ');
});

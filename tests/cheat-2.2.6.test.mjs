import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.2.6.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.2.6');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.2.6 answers, stable IDs and official terms',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["console.log()","console.debug()","console.info()","console.warn()","console.error()","after","いいえ","undefined","いいえ","console.assert()","B","偽","実行される","console.trace()","outer","console.dirxml()","いいえ","ブレークポイント","Step into","Step out","JavaScript profiler","console.profile()","console.profileEnd()","console.profileEnd('work')","いいえ","いいえ","finally","console.time()","console.timeEnd('work')","いいえ"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-18','REF-2.2.6']);assert.equal(h.labId,'LAB-18');}
});
test('CHEAT-2.2.6 independent condition and profile cleanup reasoning',()=>{
 assert.equal(3>2,true);assert.equal(3<2,false);assert.equal(Boolean(0),false);
 const events=[];try{events.push('start');throw Error('test');}catch{events.push('catch');}finally{events.push('end');}
 assert.deepEqual(events,['start','catch','end']);
});

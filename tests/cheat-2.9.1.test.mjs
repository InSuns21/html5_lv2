import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.9.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.9.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.9.1 answer contract, IDs, sources and all four official details',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["ポート","同一","別","別","別","同一","80","null","同一オリジンポリシー","いいえ","Origin","OPTIONS","Access-Control-Request-Method","Access-Control-Request-Headers","POST","不要","必要","必要","text/plain","必要","送信されない","Access-Control-Allow-Origin","Access-Control-Allow-Methods","Access-Control-Allow-Headers","Access-Control-Max-Age","https://app.example.test","いいえ","Vary: Origin","必要","拒否","Access-Control-Expose-Headers","Content-Type","null","7","いいえ","same-origin","include","withCredentials = true","Access-Control-Allow-Credentials","true","いいえ","共有できる","含めない","共有できる","opaque","0","いいえ"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.equal(h.prompt.split('［　］').length,2);assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-34','REF-2.9.1']);assert.equal(h.labId,'LAB-34');}
});
test('CHEAT-2.9.1 actual URL parsing and default ports',()=>{
 const origin=new URL('https://app.example.test/a').origin;
 const cases=['https://app.example.test:443/b','http://app.example.test/a','https://api.example.test/a','https://app.example.test:444/a','https://app.example.test/b?q=1#top'];
 assert.deepEqual(cases.map(u=>new URL(u).origin===origin?'同一':'別'),[2,3,4,5,6].map(i=>holes[i-1].answer));
 assert.equal(new URL('http://app.example.test:80').origin,'http://app.example.test');
 assert.equal(new URL('data:text/plain,a').origin,holes[7].answer);
});

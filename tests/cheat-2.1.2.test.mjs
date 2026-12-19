import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.1.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.1.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answer=(s,i)=>doc.sections[s].blocks.filter(b=>b.type==='cloze')[i].answer;
test('CHEAT-2.1.2 answer keys, IDs, detail and links',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["let","const","var","1","2","TypeError","ReferenceError","TDZ","0,1,2","3,3,3","=>","6","undefined","1","外側のレキシカル","7","TypeError","持たない","Array","2","末尾","8","0,1,2,3","浅いコピー","9","2","new C(3)","ReferenceError","extends","super(n)","ReferenceError","super.read()","5","2","undefined","バッククォート","${x}","合計:3","string","含める","pending","fulfilled","rejected","settled","5","7","rejected","executor,sync,then","Promise","拒否","6","try/catch","1,2","rejected","3"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.1.2-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.1.2'));assert.ok(['LAB-06','LAB-07','LAB-08','LAB-10'].includes(h.labId));}
});
test('CHEAT-2.1.2 actual ECMAScript results',async()=>{
 let x=1;{let x=2;assert.equal(x,2)}assert.equal(String(x),answer(0,3));
 const o={n:1};o.n=2;assert.equal(String(o.n),answer(0,4));
 assert.throws(()=>{const n=1;n=2;},{name:answer(0,5)});
 assert.throws(()=>{void t;let t=1;},{name:answer(0,6)});
 const a=[];for(let i=0;i<3;i++)a.push(()=>i);assert.equal(a.map(f=>f()).join(','),answer(0,8));
 const v=[];for(var i=0;i<3;i++)v.push(()=>i);assert.equal(v.map(f=>f()).join(','),answer(0,9));
 assert.equal(String((x=>x*2)(3)),answer(1,1));assert.equal(String((x=>{x*2})(3)),answer(1,2));assert.equal(String((()=>({n:1}))().n),answer(1,3));
 const receiver={n:7,f(){return ()=>this.n}};assert.equal(String(receiver.f().call({n:8})),answer(1,5));assert.throws(()=>new (()=>{})(),{name:answer(1,6)});
 function f(a,...rest){return rest.length}assert.equal(String(f(1,2,3)),answer(2,1));
 assert.equal(String(Math.max(...[3,8,2])),answer(2,3));assert.equal([0,...[1,2],3].join(','),answer(2,4));
 const original=[{n:1}],copy=[...original];copy[0].n=9;assert.equal(String(original[0].n),answer(2,6));assert.equal(String(({...{n:1},n:2}).n),answer(2,7));
 assert.throws(()=>{void Late;class Late{}},{name:answer(3,1)});
 class A{constructor(n){this.n=n}read(){return this.n}}class B extends A{read(){return super.read()+1}}class Bad extends A{constructor(){this.n=1;super(0)}}assert.throws(()=>new Bad(),{name:answer(3,4)});assert.equal(String(new B(4).read()),answer(3,6));
 class C{static f(){return 2}}assert.equal(String(C.f()),answer(3,7));assert.equal(String(new C().f),answer(3,8));
 assert.equal(`合計:${1+2}`,answer(4,2));assert.equal(typeof `${123}`,answer(4,3));
 assert.equal(String(await Promise.resolve(2).then(x=>x+3)),answer(5,4));assert.equal(String(await Promise.reject('NG').catch(()=>7)),answer(5,5));
 await assert.rejects(Promise.resolve(3).then(()=>{throw new Error('x')}),/x/);
 const log=[];const p=new Promise(r=>{log.push('executor');r()}).then(()=>log.push('then'));log.push('sync');await p;assert.equal(log.join(','),answer(5,7));
 async function ok(){return 4}assert.ok(ok() instanceof Promise);async function bad(){throw new Error('x')}await assert.rejects(bad(),/x/);
 assert.equal(String(await (async()=>await Promise.resolve(6))()),answer(5,10));assert.equal((await Promise.all([Promise.resolve(1),Promise.resolve(2)])).join(','),answer(5,12));await assert.rejects(Promise.all([Promise.resolve(1),Promise.reject(new Error('x'))]),/x/);assert.equal(String(await Promise.resolve(3).finally(()=>9)),answer(5,14));
});

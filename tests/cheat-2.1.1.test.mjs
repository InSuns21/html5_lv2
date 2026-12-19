import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.1.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.1.1');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answer=(s,i)=>doc.sections[s].blocks.filter(b=>b.type==='cloze')[i].answer;
test('CHEAT-2.1.1 answer keys, scope, stable IDs and links',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["プリミティブ","オブジェクト","2","1","object","bigint","プロパティ","インターフェイス","Infinity","NaN","false","Number.MAX_VALUE","最小の正","0","undefined","null","14","1","23","3","true","false","false","true","true","true","false","true","true","7","8","true","1","-4","4294967295","undefined","new","false","undefined","if/else","break","AB","continue","do...while","2","8","for...in","throw","try/catch","3","0","1","3","1","Array.isArray()","true","NaN","123","3","bc","-2","1","0","NG","3","{\"b\":null}","test()","1","false","文字列","12","1.5","true","true","false","a/b?c=d","a%2Fb%3Fc%3Dd","%2F","/","%u3042","あ","eval()","5","undefined","8","初期化","5","グローバル","スコープ","スコープチェーン","globalThis","クロージャ","2","ガーベージコレクション","use strict","strict","ReferenceError","SyntaxError","非推奨","1","false","1","1","true","null","2","3","4","6","apply()","bind()","null"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const [i,h] of holes.entries()){assert.equal(h.id,'CHEAT-2.1.1-h'+String(i+1).padStart(2,'0'));assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.ok(h.relatedIds.includes('REF-2.1.1'));assert.ok(['LAB-02','LAB-03','LAB-04','LAB-05','LAB-06','LAB-07'].includes(h.labId));}
});
test('CHEAT-2.1.1 types, operators, control and arrays',()=>{
 const equal=(s,i,v)=>assert.equal(String(v),answer(s,i));
 const a={x:1},b=a;b.x=2;equal(0,2,a.x);let x=1,y=x;y=2;equal(0,3,x);equal(0,4,typeof null);equal(0,5,typeof 1n);
 equal(1,0,1/0);equal(1,1,0/0);equal(1,2,NaN===NaN);equal(1,5,Number.MIN_VALUE/2);let z;equal(1,6,z);
 const ops=[2+3*4,7%3,'2'+3,'5'-2,1=='1',1==='1',2!='2',2!=='2','10'<'2',3>=3&&3<=3,3>3,'x' in {x:undefined},[] instanceof Array,0||7,2&&8,!0,5&3,-8>>1,-1>>>0,typeof undefined];ops.forEach((v,i)=>equal(2,i,v));const o={x:1};delete o.x;equal(2,21,'x' in o);equal(2,22,void 3);
 let s='';switch(1){case 1:s+='A';case 2:s+='B';break;default:s+='C'}equal(3,2,s);let n=0;while(n<2)n++;equal(3,5,n);let sum=0;for(let i=0;i<5;i++){if(i===2)continue;sum+=i}equal(3,6,sum);
 equal(4,0,Array(3).length);equal(4,1,Object.keys(Array(3)).length);equal(4,2,Object.keys([,undefined]).join(','));equal(4,3,[[1,2],[3,4]][1][0]);const arr=[1,2,3];arr.length=1;equal(4,4,arr.join(','));
});
test('CHEAT-2.1.1 builtins, global functions, closures and receivers',()=>{
 const equal=(s,i,v)=>assert.equal(String(v),answer(s,i));
 [Boolean('false'),Number('12px'),String(123),'A😀'.length,'abcde'.slice(1,3),Math.floor(-1.2)].forEach((v,i)=>equal(5,i,v));
 equal(5,7,new Date(0).getTime());equal(5,8,new Error('NG').message);equal(5,9,JSON.parse('{"x":3}').x);equal(5,10,JSON.stringify({a:undefined,b:NaN}));const re=/a/g;re.test('a');equal(5,12,re.lastIndex);equal(5,13,re.test('a'));
 [parseInt('12px',10),parseFloat('1.5kg'),isNaN('x'),isFinite(''),Number.isFinite(''),encodeURI('a/b?c=d'),encodeURIComponent('a/b?c=d'),decodeURI('%2F'),decodeURIComponent('%2F'),escape('あ'),unescape('%u3042')].forEach((v,i)=>equal(6,i,v));
 equal(7,0,(function(a,b){return a+b})(2,3));equal(7,1,(function(){})());equal(7,2,(function(x){return x*2})(4));equal(7,4,new Function('a','b','return a+b')(2,3));let local=1;assert.equal(new Function('return typeof local')(),'undefined');
 function make(){let n=0;return ()=>++n}const f=make();f();equal(8,4,f());assert.throws(()=>Function('"use strict"; with({}){}'),{name:answer(9,3)});
 const p={x:1},o=Object.create(p);equal(10,0,o.x);equal(10,1,Object.hasOwn(o,'x'));o.x=2;equal(10,2,p.x);delete o.x;equal(10,3,o.x);
 function C(n){this.n=n}equal(10,4,Object.getPrototypeOf(new C())===C.prototype);equal(10,5,Object.getPrototypeOf(Object.create(null)));equal(10,6,new C(2).n);
 const q={x:3,f(){return this.x}};equal(11,0,q.f());function get(){return this.x}equal(11,1,get.call({x:4}));function add(a,b){return this.x+a+b}equal(11,2,add.call({x:1},2,3));equal(11,5,(function(){'use strict';return this}).call(null));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.5.4.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.5.4');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["ArrayBuffer","TypedArray","DataView","8","2","4","2","4","1","true","subarray","slice","10,99,30,40","20,77","コピー","255,0,2,3","0,255,2,4","127,-128,-1","big endian","little endian","4660","13330","18,205,171,0","18,171,205,0","RangeError","RangeError","Blob","2","BC","arrayBuffer()","createObjectURL","revokeObjectURL","失敗"];
test('CHEAT-2.5.4 complete scope, stable holes and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const detail of details)for(const term of detail.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason.length>0);assert.deepEqual(h.relatedIds,['DAY-26','REF-2.5.4']);assert.equal(h.labId,'LAB-26');}
});

function verifyValues(){
 const b=new ArrayBuffer(8),w=new Uint16Array(b,2,2),d=new DataView(b,1,4);
 const a=new Uint8Array([10,20,30,40]),s=a.subarray(1,3),c=a.slice(1,3);s[0]=99;c[1]=77;
 const bytes=new Uint8Array([0x12,0x34,0,0]),dv=new DataView(bytes.buffer);
 const big=String(dv.getUint16(0)),little=String(dv.getUint16(0,true));
 dv.setUint16(1,0xABCD,true);const le=bytes.join(',');dv.setUint16(1,0xABCD);const be=bytes.join(',');
 let range,alignment;try{dv.getUint16(3);}catch(e){range=e.name;}try{new Uint16Array(bytes.buffer,1,1);}catch(e){alignment=e.name;}
 return {h04:String(b.byteLength),h05:String(w.length),h06:String(w.byteLength),h07:String(w.byteOffset),h08:String(d.byteLength),h09:String(d.byteOffset),h10:String(w.buffer===b),h13:a.join(','),h14:c.join(','),h16:new Uint8Array([-1,256,2.5,3.5]).join(','),h17:new Uint8ClampedArray([-1,256,2.5,3.5]).join(','),h18:new Int8Array([127,128,255]).join(','),h21:big,h22:little,h23:le,h24:be,h25:range,h26:alignment};
}
async function verifyBlob(){
 const a=new Uint8Array([65,66,67]),blob=new Blob([a.subarray(1)],{type:'text/plain'});a[1]=90;
 const url=URL.createObjectURL(blob);let fetched;try{fetched=await(await fetch(url)).text();}finally{URL.revokeObjectURL(url);}
 let revoked=false;try{await fetch(url);}catch{revoked=true;}
 return {h28:String(blob.size),h29:await blob.text(),fetched,revoked,prefix:url.startsWith('blob:'),array:[...new Uint8Array(await blob.arrayBuffer())]};
}

test('CHEAT-2.5.4 numeric view and Blob answers against Node',async()=>{
 const answer=k=>holes.find(h=>h.id==='CHEAT-2.5.4-'+k).answer;
 for(const [k,v] of Object.entries(verifyValues()))assert.equal(v,answer(k),k);
 const blob=await verifyBlob();
 assert.equal(blob.h28,answer('h28'));assert.equal(blob.h29,answer('h29'));assert.equal(blob.fetched,'BC');assert.equal(blob.revoked,true);assert.equal(blob.prefix,true);assert.deepEqual(blob.array,[66,67]);
});

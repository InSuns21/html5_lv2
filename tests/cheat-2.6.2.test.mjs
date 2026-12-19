import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.6.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.6.2');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
const answers=["XMLHttpRequest","open()","true","setRequestHeader()","send()","InvalidStateError","abort()","readyState","0","1","2","3","4","onreadystatechange","status","statusText","load","404","0","responseType","json","response","42","ArrayBuffer","responseText","InvalidStateError","responseXML","getResponseHeader()","fixed","null","getAllResponseHeaders()","overrideMimeType()","XMLHttpRequestEventTarget","onloadstart","onprogress","loaded","lengthComputable","upload","timeout","0","ontimeout","onabort","onerror","onload","onloadend","loadstart,abort,loadend","0","withCredentials","false","CORS","Access-Control-Expose-Headers","Cache-Control","no-store","no-cache"];
test('CHEAT-2.6.2 complete scope, stable holes and answer contract',()=>{
 assert.deepEqual(holes.map(h=>h.answer),answers);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const detail of details)for(const term of detail.terms)assert.ok(JSON.stringify(doc).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason.length>0);assert.deepEqual(h.relatedIds,['DAY-27','REF-2.6.2']);assert.equal(h.labId,'LAB-27');}
});

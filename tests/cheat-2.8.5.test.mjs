import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/cheatsheets/2.8.5.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.8.5');
const holes=doc.sections.flatMap(s=>s.blocks).filter(b=>b.type==='cloze');
test('CHEAT-2.8.5 answer contract, stable IDs and scope',()=>{
 assert.deepEqual(holes.map(h=>h.answer),["Performance","timing","PerformanceTiming","navigation","再読み込み","いけません","navigationStart","unloadEventStart","unloadEventEnd","redirectStart","redirectEnd","fetchStart","domainLookupStart","domainLookupEnd","connectStart","connectEnd","secureConnectionStart","requestStart","responseStart","responseEnd","15","25","80","domLoading","domInteractive","domContentLoadedEventStart","domContentLoadedEventEnd","domComplete","loadEventStart","loadEventEnd","navigationStart","304","navigation","PerformanceNavigationTiming","0","startTime","timeStamp","now()","PerformanceResourceTiming","resource","描画","Timing-Allow-Origin"]);
 assert.deepEqual([...new Set(holes.flatMap(h=>h.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.equal(new Set(holes.map(h=>h.id)).size,holes.length);
 for(const h of holes){assert.ok(h.prompt.includes('［　］'));assert.ok(h.reason);assert.deepEqual(h.relatedIds,['DAY-32','REF-2.8.5']);assert.equal(h.labId,'LAB-32');}
 const answer=id=>Number(holes.find(h=>h.id==='CHEAT-2.8.5-'+id).answer);
 assert.equal(answer('h21'),1020-1005);
 assert.equal(answer('h22'),1055-1030);
 assert.equal(answer('h23'),1140-1060);
 assert.equal(answer('h32'),1304-1000);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.4.1.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(x=>x.scope==='2.4.1');
const items=doc.sections.flatMap(s=>s.items);const get=slug=>items.find(i=>i.id==='REF-2.4.1-'+slug);
test('REF-2.4.1 official coverage, item contracts and example syntax',()=>{
 assert.equal(doc.referenceVersion,2);assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(d=>d.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(doc).includes(term),term);
 assert.deepEqual(items.filter(i=>i.kind==='method').map(i=>i.name),['HTMLMediaElement.play()','HTMLMediaElement.pause()','HTMLMediaElement.load()','CanvasRenderingContext2D.drawImage()']);
 assert.deepEqual(items.filter(i=>i.kind==='property'&&i.value.readOnly).map(i=>i.id.split('-').at(-1)),['ended','paused','played','networkState','readyState','error']);
 assert.equal(get('play').returns.type,'Promise<void>');for(const slug of ['pause','load','drawImage'])assert.equal(get(slug).returns.type,'undefined');
 assert.deepEqual(get('play').exceptions.map(e=>e.name),['NotAllowedError','NotSupportedError','AbortError']);
 for(const i of items){assert.ok(i.relatedIds.includes('DAY-22')&&i.relatedIds.includes('LAB-22'));if(i.example){new vm.Script(i.example.code);assert.equal(i.example.labId,'LAB-22');}}
});

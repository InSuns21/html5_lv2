import test from 'node:test';
import assert from 'node:assert/strict';
import {validateCorpus} from '../scripts/schema.mjs';
import {publicData,projectDocument} from '../scripts/build.mjs';
import {referenceIndex,filterEntries,filterReferenceItems,resolveReferenceTarget,parseRoute,hrefFor} from '../src/model.js';
import {reference,corpus} from './fixtures/reference-v2.mjs';
test('REF v2 validates structured API and non-API entries',()=>assert.deepEqual(validateCorpus(corpus()),[]));
const first=c=>c.documents[0].sections[0].items[0];
const second=c=>c.documents[0].sections[0].items[1];
for(const [title,modify,expected] of [
 ['missing return',c=>delete first(c).returns,'required structured fields'],
 ['concept cannot have arguments',c=>second(c).parameters=[],'parameters/returns only'],
 ['required parameter default',c=>first(c).parameters[0].defaultValue='null','default only'],
 ['duplicate ID',c=>second(c).id=first(c).id,'duplicate stable ID'],
 ['bad source',c=>first(c).sourceIds=['missing'],'unknown source'],
 ['bad detail',c=>first(c).scopeDetailIds=['missing'],'unknown/out-of-scope detail'],
 ['missing coverage',c=>second(c).scopeDetailIds=['detail-worker'],'uncovered reference detail'],
 ['bad link',c=>first(c).relatedIds=['missing'],'unknown reference link'],
 ['bad example lab',c=>first(c).example.labId='DAY-31','labId must be lab'],
 ['mixed section',c=>c.documents[0].sections[0].blocks=[],'must use items'],
 ['wrong version',c=>c.documents[0].referenceVersion=3,'unsupported reference version'],
 ['property without value',c=>delete c.documents[0].sections[0].items[3].value,'required structured fields'],
 ['event without target',c=>delete c.documents[0].sections[0].items[2].event.target,'required structured fields']
])test('REF v2 rejects '+title,()=>{const c=corpus();modify(c);assert.ok(validateCorpus(c).some(e=>e.includes(expected)),validateCorpus(c).join('\n'));});
test('legacy REF is rejected after migration',()=>{const c=corpus();const d=c.documents[0];delete d.referenceVersion;delete d.summary;d.sections=[{id:'REF-2.8.1-s1',title:'旧節',blocks:[{type:'paragraph',text:'旧形式の本文です。'}]}];assert.ok(validateCorpus(c).some(e=>e.includes('unsupported reference version')));assert.throws(()=>referenceIndex(d),/Unsupported reference version/);assert.throws(()=>projectDocument(d),/Unsupported reference version/);});
test('public projection preserves v2 fields and strips unknown nested fields',()=>{
 const d=structuredClone(reference);d.private='secret';const i=d.sections[0].items[0];i.private='secret';i.parameters[0].private='secret';i.example.private='secret';i.returns.private='secret';const p=projectDocument(d);
 assert.deepEqual(p,reference);assert.ok(!JSON.stringify(p).includes('secret'));
 const {catalog,verified}=publicData(corpus());assert.deepEqual(verified.get(reference.id),reference);
 assert.deepEqual(catalog.entries[0].referenceItems,referenceIndex(reference));
 const e=catalog.entries;assert.equal(filterEntries(e,'ＰＯＳＴＭＥＳＳＡＧＥ')[0].id,reference.id);
 assert.deepEqual(filterReferenceItems(e,'2.8.1 メッセージ送信').map(x=>x.item.id),['REF-2.8.1-post-message']);
 assert.deepEqual(filterReferenceItems(e,'structured clone').map(x=>x.item.id),['REF-2.8.1-clone']);
 assert.equal(filterReferenceItems(e,'detail-clone').length,1);
 assert.equal(filterReferenceItems(e,'').length,0);
 const t=resolveReferenceTarget(e,'REF-2.8.1-clone');assert.equal(t.section,'REF-2.8.1-clone');
 assert.equal(parseRoute(hrefFor(t.id,t.section),catalog).section,t.section);
 assert.equal(resolveReferenceTarget(e,'DAY-31').id,'DAY-31');
 assert.equal(resolveReferenceTarget(e,'missing'),null);
});

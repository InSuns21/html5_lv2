import test from 'node:test';
import assert from 'node:assert/strict';
import {publicData,projectDocument,expectedPublicPaths,assertPublicPaths,PUBLIC_STATIC} from '../scripts/build.mjs';
const base={kind:'lesson',status:'verified',title:'test',scope:['2.1.1'],prerequisites:[],sources:[{id:'x',title:'source',url:'https://example.invalid',checked:'2026-12-16',internal:'omit'}],sections:[{id:'s',title:'section',blocks:[{type:'paragraph',text:'hello',privateNote:'omit'}],privateNote:'omit'}],privateNote:'omit'};
test('only verified completed bodies are selected and unknown fields are projected out',()=>{
 const docs=[{...base,id:'DAY-01'},{...base,id:'DAY-02'},{...base,id:'DAY-03',status:'draft'}];
 const corpus={documents:docs,tasks:docs.map(d=>({id:d.id,title:d.title,kind:d.kind,scope:d.scope})),states:{'DAY-01':'plan_done','DAY-02':'plan_progress','DAY-03':'plan'},coverage:{items:[]}};
 const {verified,catalog}=publicData(corpus);
 assert.deepEqual([...verified.keys()],['DAY-01']);assert.deepEqual(catalog.entries.map(e=>e.ready),[true,false,false]);
 const result=verified.get('DAY-01');
 assert.equal(result.privateNote,undefined);assert.equal(result.sources[0].internal,undefined);assert.equal(result.sections[0].blocks[0].privateNote,undefined);
 assert.throws(()=>projectDocument(docs[2]));
});
test('public paths are exact and never include the runner or arbitrary files',()=>{
 const paths=expectedPublicPaths(new Map([['DAY-01',{kind:'lesson'}],['LAB-03',{kind:'lab'}]]));
 assert.equal(PUBLIC_STATIC['playground/ui.js'],'src/playground/read-only.js');
 assert.ok(paths.includes('data/lab-sources/LAB-03.json'));assert.ok(!paths.includes('playground/sandbox.js'));
 assertPublicPaths(paths,paths);
 for(const p of ['.git/config','fixtures/server.mjs','plan/tasks.json','playground/sandbox.js','data/content/DAY-02.json','content/labs/03/a.js'])assert.throws(()=>assertPublicPaths([...paths,p],paths));
 assert.throws(()=>assertPublicPaths(paths.slice(1),paths));
 assert.throws(()=>expectedPublicPaths(new Map([['../escape',{kind:'lesson'}]])));
});

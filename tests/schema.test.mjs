import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCorpus } from '../scripts/schema.mjs';
const make=()=>({
 tasks:[{id:'CHEAT-2.1.1',kind:'cheatsheet',title:'型',asset:'content/cheatsheets/2.1.1.json',dependencies:[],scope:['2.1.1']},{id:'LAB-02',kind:'lab',title:'型実験',asset:'content/labs/02/',dependencies:[]}],
 coverage:{items:[{id:'2.1.1'}]},details:{items:[{id:'2.1.1-type',scope:'2.1.1'}]},states:{'CHEAT-2.1.1':'plan_done','LAB-02':'plan'},
 documents:[{id:'CHEAT-2.1.1',kind:'cheatsheet',title:'型',scope:['2.1.1'],status:'verified',prerequisites:[],sources:[{id:'ecma',title:'ECMA-262',url:'https://tc39.es/ecma262/',checked:'2026-12-16'}],sections:[{id:'CHEAT-2.1.1-s1',title:'型',blocks:[{type:'cloze',id:'CHEAT-2.1.1-h1',prompt:'typeof null の結果は？',answer:'object',reason:'歴史的な仕様',scopeDetailIds:['2.1.1-type'],sourceIds:['ecma'],relatedIds:['LAB-02'],labId:'LAB-02'}]}]}]
});
const block=c=>c.documents[0].sections[0].blocks[0];
test('valid cloze and planned lab link',()=>assert.deepEqual(validateCorpus(make()),[]));
for(const [name,change,pattern] of [
 ['missing source',c=>block(c).sourceIds=['missing'],/unknown source/],
 ['duplicate ID',c=>c.documents[0].sections[0].blocks.push({...block(c)}),/duplicate stable ID/],
 ['unknown detail',c=>block(c).scopeDetailIds=['missing'],/unknown\/out-of-scope detail/],
 ['missing answer',c=>delete block(c).answer,/prompt, answer/],
 ['wrong lab link',c=>block(c).labId='CHEAT-2.1.1',/unknown link/],
 ['embedded HTML',c=>block(c).html='<b>answer</b>',/separate prompt/],
 ['missing document',c=>c.documents=[],/completed document missing/],
 ['unfinished dependency',c=>c.tasks[0].dependencies=['LAB-02'],/unfinished dependency/],
 ['cycle',c=>{c.tasks[0].dependencies=['LAB-02'];c.tasks[1].dependencies=['CHEAT-2.1.1'];},/dependency cycle/],
 ['invalid date',c=>c.documents[0].sources[0].checked='2026-02-30',/invalid source checked date/],
 ]) test(name,()=>{const c=make();change(c);assert.match(validateCorpus(c).join('\n'),pattern);});

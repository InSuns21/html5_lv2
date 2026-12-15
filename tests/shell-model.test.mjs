import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRoute,filterEntries,groupByScope,neighbors,hrefFor} from '../src/model.js';
const entries=[{id:'DAY-03',kind:'lesson',title:'演算子',scope:['2.1.1'],terms:['typeof']},{id:'REF-2.5.1',kind:'reference',title:'Web Storage',scope:['2.5.1'],terms:['localStorage']},{id:'REF-2.5.2',kind:'reference',title:'IndexedDB',scope:['2.5.2'],terms:[]}];
const catalog={entries};
test('stable route including deep link',()=>{
 const route=parseRoute('#day-03/DAY-03-s1',catalog);
 assert.equal(route.entry.id,'DAY-03');assert.equal(route.section,'DAY-03-s1');
 assert.equal(hrefFor('DAY-03','DAY-03-s1'),'#day-03/DAY-03-s1');
 assert.equal(parseRoute('#references',catalog).category,'references');
 assert.equal(parseRoute('#%E0',catalog).type,'missing');assert.equal(parseRoute('#__proto__',catalog).type,'missing');
});
test('full-width and case insensitive search',()=>{
 assert.deepEqual(filterEntries(entries,'２.５.１ LOCALSTORAGE').map(x=>x.id),['REF-2.5.1']);
 assert.deepEqual(filterEntries(entries,'none'),[]);
});
test('scope order and previous/next',()=>{
 const grouped=groupByScope(entries.slice(1),[{id:'2.5.1',domain:'2.5',group:'ストレージ'},{id:'2.5.2',domain:'2.5',group:'ストレージ'}]);
 assert.equal(grouped.length,1);assert.equal(grouped[0].entries.length,2);
 assert.equal(neighbors(entries,'REF-2.5.1').previous.id,'DAY-03');
});

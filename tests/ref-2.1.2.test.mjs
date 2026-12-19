import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../content/reference/2.1.2.json',import.meta.url),'utf8'));
const details=JSON.parse(readFileSync(new URL('../plan/scope-detail.json',import.meta.url),'utf8')).items.filter(i=>i.scope==='2.1.2');
const items=doc.sections.flatMap(s=>s.items);
const item=id=>items.find(i=>i.id==='REF-2.1.2-'+id);
const outputs={
  "let": [
    "2",
    "3"
  ],
  "const": [
    "2",
    "TypeError"
  ],
  "var": [
    "undefined",
    "2"
  ],
  "tdz": [
    "ReferenceError",
    "3"
  ],
  "iteration-binding": [
    "0,1,2"
  ],
  "arrow": [
    "8 3"
  ],
  "arrow-this": [
    "2"
  ],
  "arrow-arguments": [
    "5",
    "TypeError"
  ],
  "rest": [
    "1 true 2,3"
  ],
  "spread-call": [
    "4"
  ],
  "spread-array": [
    "1 2 3"
  ],
  "spread-object": [
    "3 2 1"
  ],
  "default-parameter": [
    "7 7 null"
  ],
  "class": [
    "3 false"
  ],
  "constructor": [
    "8"
  ],
  "extends": [
    "A true true"
  ],
  "super-constructor": [
    "6 1"
  ],
  "super-method": [
    "5"
  ],
  "static": [
    "2 undefined"
  ],
  "template-literal": [
    "x=4"
  ],
  "tagged-template": [
    "x=6!"
  ],
  "promise-state": [
    "sync",
    "4"
  ],
  "promise": [
    "executor",
    "after",
    "2"
  ],
  "then": [
    "6"
  ],
  "catch": [
    "bad",
    "7"
  ],
  "finally": [
    "cleanup",
    "3"
  ],
  "resolve": [
    "true",
    "8"
  ],
  "reject": [
    "bad"
  ],
  "all": [
    "A,B"
  ],
  "race": [
    "B"
  ],
  "all-settled": [
    "rejected X 2"
  ],
  "any": [
    "B"
  ],
  "microtask": [
    "A",
    "B",
    "C"
  ],
  "async": [
    "body",
    "true",
    "2"
  ],
  "await": [
    "A",
    "B",
    "3"
  ],
  "async-arrow": [
    "4"
  ],
  "await-error": [
    "bad",
    "done"
  ],
  "parallel": [
    "start1",
    "start2",
    "end1",
    "end2",
    "1,2"
  ]
};
test('ES2015+ dictionary covers official details, terms and contracts',()=>{
 assert.equal(doc.referenceVersion,2);
 assert.deepEqual([...new Set(items.flatMap(i=>i.scopeDetailIds))].sort(),details.map(i=>i.id).sort());
 for(const d of details)for(const term of d.terms)assert.ok(JSON.stringify(items.filter(i=>i.scopeDetailIds.includes(d.id))).includes(term.replace(/\(\)$/,'')),term);
 assert.equal(new Set(items.map(i=>i.id)).size,items.length);
 assert.equal(item('promise').returns.type,'Promise');
 assert.equal(item('then').parameters[0].required,false);
 assert.ok(item('const').exceptions.some(e=>e.name==='TypeError'));
 assert.ok(item('all-settled').tags.includes('supplement'));
 for(const i of items)assert.ok(i.relatedIds.includes('CHEAT-2.1.2'));
});
test('all ES2015+ examples run as separate classic scripts in Node VM',async()=>{
 assert.deepEqual(Object.keys(outputs).sort(),items.filter(i=>i.example).map(i=>i.id.replace('REF-2.1.2-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const logs=[];const script=new vm.Script(item(id).example.code);
  script.runInNewContext({console:{log:(...a)=>logs.push(a.map(String).join(' '))}},{timeout:1000});
  await new Promise(resolve=>setImmediate(resolve));assert.deepEqual(logs,expected,id);
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {validateScopeDetail} from '../scripts/scope-detail.mjs';
const read=p=>readFile(new URL('../plan/'+p,import.meta.url),'utf8').then(JSON.parse);
const detail=await read('scope-detail.json'),coverage=await read('coverage.json'),tasks=await read('tasks.json');
test('all 28 official scope allocations have details',()=>{
 assert.equal(detail.sections.length,28);assert.equal(detail.weightTotal,136);
 assert.deepEqual(validateScopeDetail(detail,coverage,tasks),[]);
});
test('missing scope and wrong link detected',()=>{
 const d=structuredClone(detail);d.items=d.items.filter(x=>x.scope!=='2.9.2');d.items[0].cheatsheetId='CHEAT-2.9.2';
 const errors=validateScopeDetail(d,coverage,tasks).join('\n');
 assert.match(errors,/missing scope 2.9.2/);assert.match(errors,/incorrect ref\/cheat/);
});
test('legacy terms and corrected official identifiers retained',()=>{
 const ids=new Set(detail.items.flatMap(d=>d.terms));
 for(const x of ['ApplicationCache','PerformanceTiming','onformchange','close()','lastModifiedDate','parseInt()','coords','currentTime','ontimeupdate'])assert.ok(ids.has(x),x);
});

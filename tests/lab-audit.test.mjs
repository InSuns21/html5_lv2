import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');
test('AUDIT-LABS all 34 lab plans and 96 examples retain evidence, sources and regression',()=>{
 const tasks=JSON.parse(read('plan/tasks.json')).filter(t=>t.kind==='lab');
 assert.equal(tasks.length,34);
 const seen=new Set(),modes={},statuses={};
 for(const task of tasks){
  const n=task.id.slice(-2),doc=JSON.parse(read(task.asset+'index.json'));
  assert.equal(doc.id,task.id);assert.equal(doc.status,'verified');assert.ok(existsSync(new URL('plan_done/'+task.id+'.md',root)));
  assert.ok(doc.examples.length>=task.targetExamples);
  for(const path of ['tests/lab-'+n+'.test.mjs','tests/browser/lab-'+n+'.spec.mjs']){
   const code=read(path).toLowerCase();
   assert.match(code,/\btest\s*\(/,path);
   assert.ok(code.includes('lab-'+n)||code.includes('labs/'+n+'/'),path);
  }
  for(const e of doc.examples){
   assert.ok(!seen.has(e.id),e.id);seen.add(e.id);
   modes[e.mode]=(modes[e.mode]??0)+1;statuses[e.test.status]=(statuses[e.test.status]??0)+1;
   for(const field of ['context','reset'])assert.ok(e[field].trim(),e.id+' '+field);
   assert.ok(e.requirements.length&&e.sourceRefs.length&&Object.keys(e.expected).length,e.id);
   assert.ok(e.test.evidence.trim()&&e.test.method.trim(),e.id);
   for(const path of Object.values(e.source))assert.ok(read(task.asset+path).length,e.id+' '+path);
   if(e.mode==='legacy'){assert.equal(e.id,'LAB-33-legacy');assert.equal(e.test.status,'unavailable');assert.match(e.test.evidence,/旧API/);}
   else assert.equal(e.test.status,'passed',e.id);
   if(e.mode==='device')assert.match(e.test.evidence,/実端末.*未検証/);
  }
 }
 assert.equal(seen.size,96);assert.deepEqual(modes,{worker:36,iframe:31,local:27,device:1,legacy:1});assert.deepEqual(statuses,{passed:95,unavailable:1});
});

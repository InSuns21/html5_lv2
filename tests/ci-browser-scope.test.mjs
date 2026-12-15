import test from 'node:test';
import assert from 'node:assert/strict';
import {needsBrowser,changedPaths,main} from '../scripts/ci-browser-scope.mjs';

test('claim and infrastructure-only plan moves do not require a browser',()=>{
 assert.equal(needsBrowser(['plan/DAY-09.md','plan_progress/DAY-09.md']),false);
 assert.equal(needsBrowser(['plan_progress/INFRA-PROGRESS.md','plan_done/INFRA-PROGRESS.md']),false);
});
test('content readiness, executable files and unknown paths always require a browser',()=>{
 for(const path of ['plan_done/DAY-09.md','plan_done/LAB-02.md','plan_done/REF-2.1.1.md','plan_done/CHEAT-2.1.1.md','plan_done/QUIZ-03.md','plan_done/MOCK-A.md','plan_done/REV-X.md','content/days/09.json','src/app.js','fixtures/server.mjs','plan/tasks.json','plan/scope-detail.json','plan/coverage.json','package.json','package-lock.json','.github/workflows/browser-shell.yml','docs/other.md']){
  assert.equal(needsBrowser(['plan/DAY-09.md',path]),true,path);
 }
 assert.equal(needsBrowser([]),true);assert.equal(needsBrowser(null),true);
});
test('invalid ranges and unknown events fall back to running browser tests',()=>{
 assert.throws(()=>changedPaths('bad','bad','push'));
 assert.equal(main({BASE_SHA:'bad',HEAD_SHA:'bad',EVENT_NAME:'push'}),true);
});

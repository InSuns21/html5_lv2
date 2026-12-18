import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {candidateWorkerAllowed,CANDIDATE_PARENT,CANDIDATE_PREFIX,CANDIDATE_RUNNER,POLICY_VERSION} from '../src/playground/candidate-policy.js';
import {candidateEntry,sourceDigest,runnerDocument,expectedCandidatePaths} from '../scripts/build-lab-candidate.mjs';
import {CANDIDATE_PINS} from '../scripts/lab-candidate-pins.mjs';
import {PUBLIC_STATIC,assertPublicPaths} from '../scripts/build.mjs';
const doc={id:'LAB-02',kind:'lab',status:'verified'},example={id:'LAB-02-types',mode:'worker'},raw={js:'console.log(1)'};
const loc={origin:CANDIDATE_PARENT,pathname:CANDIDATE_PREFIX},pin={docId:doc.id,sha256:sourceDigest(raw)};
test('candidate source pins and runtime permissions fail closed',()=>{
 const entry=candidateEntry(pin,doc,example,raw),policy={[example.id]:entry};
 assert.equal(entry.version,POLICY_VERSION);
 assert.equal(entry.sha256,createHash('sha256').update(JSON.stringify({html:'',css:'',js:raw.js})).digest('hex'));
 assert.equal(candidateWorkerAllowed(policy,doc,example,raw,loc),true);
 for(const args of [
  [policy,doc,example,{js:'console.log(2)'},loc],
  [policy,doc,example,{...raw,extra:'x'},loc],
  [policy,{...doc,status:'draft'},example,raw,loc],
  [policy,{...doc,id:'LAB-03'},example,raw,loc],
  [policy,doc,{...example,id:'LAB-02-unknown'},raw,loc],
  [policy,doc,{...example,mode:'iframe'},raw,loc],
  [policy,doc,example,raw,{...loc,origin:'https://example.invalid'}],
  [policy,doc,example,raw,{...loc,pathname:'/other/'}],
  [{[example.id]:{...entry,version:'old'}},doc,example,raw,loc]
 ])assert.equal(candidateWorkerAllowed(...args),false);
 assert.throws(()=>candidateEntry(pin,doc,example,{js:'console.log(2)'}),/review and repin/);
 assert.throws(()=>candidateEntry(pin,doc,{...example,mode:'iframe'},raw));
 assert.equal(Object.keys(CANDIDATE_PINS).length,15);
});
test('runner uses exact hash, no inline wildcard, and candidate files are distinct',()=>{
 const {html,csp}=runnerDocument(),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const digest=createHash('sha256').update(script).digest('base64');
 assert.ok(csp.includes("'sha256-"+digest+"'"));assert.ok(csp.includes("connect-src 'none'"));
 assert.ok(csp.includes("worker-src blob:"));assert.ok(!csp.includes('unsafe-inline'));assert.ok(!csp.includes('unsafe-eval'));
 assert.notEqual(new URL(CANDIDATE_RUNNER).hostname,new URL(CANDIDATE_PARENT).hostname);
 assert.equal(PUBLIC_STATIC['playground/ui.js'],'src/playground/read-only.js');
 const paths=expectedCandidatePaths(['index.html','playground/ui.js']);
 assert.ok(paths.includes('playground/worker-frame.html'));assert.ok(paths.includes('playground/candidate-worker.js'));
 assert.ok(!paths.includes('playground/sandbox.js'));
 assert.throws(()=>assertPublicPaths([...paths,'unexpected.js'],paths));
});

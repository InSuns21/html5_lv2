import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {domCandidateEntry,domRunnerDocument,expectedCandidatePaths} from '../scripts/build-lab-candidate.mjs';
import {DOM_PINS} from '../scripts/lab-candidate-pins.mjs';
import {candidateDomAllowed,CANDIDATE_PARENT,CANDIDATE_PREFIX,domRunnerUrl,domPolicyVersion,DOM_POLICY_VERSION,DOM_MEDIA_POLICY_VERSION} from '../src/playground/candidate-policy.js';
const doc={id:'LAB-11',kind:'lab',status:'verified'},example={id:'LAB-11-tree',mode:'iframe'};
const raw={html:'<p>例</p>',css:'',js:'console.log(1)'};
const pin={docId:doc.id,sha256:createHash('sha256').update(JSON.stringify(raw)).digest('hex')};
const loc={origin:CANDIDATE_PARENT,pathname:CANDIDATE_PREFIX};
test('fixed DOM candidate pins, size bounds and fail-closed mode/URL checks',()=>{
 const entry=domCandidateEntry(pin,doc,example,raw),policy={[example.id]:entry};
 assert.ok(candidateDomAllowed(policy,doc,example,raw,loc));
 assert.equal(candidateDomAllowed(policy,doc,example,{...raw,html:'<script>alert(1)</script>'},loc),false);
 assert.equal(candidateDomAllowed(policy,doc,example,{...raw,html:'あ'.repeat(30000)},loc),false);
 assert.equal(candidateDomAllowed(policy,doc,{...example,mode:'worker'},raw,loc),false);
 assert.equal(candidateDomAllowed({[example.id]:{...entry,url:'https://example.invalid'}},doc,example,raw,loc),false);
 assert.throws(()=>domCandidateEntry(pin,doc,example,{...raw,js:'console.log(2)'}),/review and repin/);
 assert.throws(()=>domRunnerUrl('../x'));
 assert.equal(Object.keys(DOM_PINS).length,31);
 assert.ok(expectedCandidatePaths([]).includes('playground/dom/LAB-11-tree.html'));
});
test('DOM frame has exact script hashes, no blob or unsafe-eval, and safely escaped fixed HTML',()=>{
 const entry=domCandidateEntry(pin,doc,example,raw),{html,csp}=domRunnerDocument(example.id,entry);
 const boot=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 for(const script of [boot,raw.js])assert.ok(csp.includes("'sha256-"+createHash('sha256').update(script).digest('base64')+"'"));
 assert.ok(csp.includes("worker-src 'none'"));assert.ok(csp.includes("connect-src 'none'"));
 assert.ok(!csp.includes('blob:'));assert.ok(!csp.includes('unsafe-eval'));assert.ok(!csp.split(';')[1].includes('unsafe-inline'));
 assert.ok(!boot.includes('<p>例</p>'));
});

test('media exception is versioned and limited to three fixed IDs',()=>{
 for(const id of Object.keys(DOM_PINS)){
  const d={...doc,id:DOM_PINS[id].docId},e={id,mode:'iframe'},p={...pin,docId:d.id};
  const entry=domCandidateEntry(p,d,e,raw),media=['LAB-22-playback','LAB-22-error','LAB-22-video'].includes(id);
  assert.equal(domPolicyVersion(id),media?DOM_MEDIA_POLICY_VERSION:DOM_POLICY_VERSION);
  const {csp}=domRunnerDocument(id,entry);
  assert.ok(csp.includes(media?"media-src blob:":"media-src 'none'"));
  assert.ok(csp.includes("connect-src 'none'"));
  assert.ok(csp.includes("worker-src 'none'"));
  assert.ok(!csp.split(';')[1].includes('blob:'));
  const wrong={...entry,version:media?DOM_POLICY_VERSION:DOM_MEDIA_POLICY_VERSION};
  assert.equal(candidateDomAllowed({[id]:wrong},d,e,raw,loc),false);
  assert.throws(()=>domRunnerDocument(id,wrong),/policy version mismatch/);
 }
});

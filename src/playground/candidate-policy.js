import {normalizeSource} from './model.js';
// Local candidate only. These values never come from query strings or learner storage.
export const CANDIDATE_PARENT='http://127.0.0.1:4175';
export const CANDIDATE_PREFIX='/html5_lv2/';
export const CANDIDATE_RUNNER='http://127.0.0.2:4176/worker.html';
export const POLICY_VERSION='worker-candidate-v1';
export function isCandidateLocation(location){
 return location?.origin===CANDIDATE_PARENT&&typeof location.pathname==='string'&&location.pathname.startsWith(CANDIDATE_PREFIX);
}
export function candidateWorkerAllowed(policy,doc,example,raw,location){
 if(!isCandidateLocation(location)||doc?.status!=='verified'||doc.kind!=='lab'||example?.mode!=='worker'||!policy||!Object.hasOwn(policy,example.id))return false;
 const entry=policy[example.id];
 if(!entry||entry.docId!==doc.id||entry.version!==POLICY_VERSION||typeof entry.sha256!=='string'||!/^[0-9a-f]{64}$/.test(entry.sha256))return false;
 try{
  const source=normalizeSource('worker',raw);
  // The build independently verifies a pinned SHA-256. Exact original source equality
  // is synchronous and fail-closed even if the fetched JSON is changed.
  return source.html===entry.source.html&&source.css===entry.source.css&&source.js===entry.source.js;
 }catch{return false;}
}

export const DOM_POLICY_VERSION='fixed-dom-candidate-v1';
export const DOM_MEDIA_POLICY_VERSION='fixed-dom-media-candidate-v1';
export function domPolicyVersion(id){return ['LAB-22-playback','LAB-22-error','LAB-22-video'].includes(id)?DOM_MEDIA_POLICY_VERSION:DOM_POLICY_VERSION;}
export function domRunnerUrl(id){
 if(typeof id!=='string'||!/^LAB-\d{2}-[a-z0-9-]+$/.test(id))throw Error('固定DOM例IDが不正です');
 return new URL('/dom/'+id+'.html',CANDIDATE_RUNNER).href;
}
export function candidateDomAllowed(policy,doc,example,raw,location){
 if(!isCandidateLocation(location)||doc?.status!=='verified'||doc.kind!=='lab'||example?.mode!=='iframe'||!policy||!Object.hasOwn(policy,example.id))return false;
 const entry=policy[example.id];
 if(!entry||entry.docId!==doc.id||entry.version!==domPolicyVersion(example.id)||typeof entry.sha256!=='string'||!/^[0-9a-f]{64}$/.test(entry.sha256))return false;
 try{
  if(entry.url!==domRunnerUrl(example.id))return false;
  const source=normalizeSource('iframe',raw);
  return source.html===entry.source.html&&source.css===entry.source.css&&source.js===entry.source.js;
 }catch{return false;}
}

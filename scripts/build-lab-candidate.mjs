import {readFile,writeFile,readdir,lstat,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {build,assertPublicPaths} from './build.mjs';
import {CANDIDATE_PINS,DOM_PINS} from './lab-candidate-pins.mjs';
import {LIMITS,normalizeSource,formatValue} from '../src/playground/model.js';
import {workerMain} from '../src/playground/worker-runtime.js';
import {candidateFrameMain} from '../src/playground/candidate-frame.js';
import {candidateDomFrameMain} from '../src/playground/candidate-dom-frame.js';
import {CANDIDATE_PARENT,CANDIDATE_RUNNER,POLICY_VERSION,DOM_MEDIA_POLICY_VERSION,domPolicyVersion,domRunnerUrl} from '../src/playground/candidate-policy.js';
const root=fileURLToPath(new URL('..',import.meta.url));
export const CANDIDATE_EXTRA=Object.freeze({
 'playground/model.js':'src/playground/model.js',
 'playground/editor-ui.js':'src/playground/editor-ui.js',
 'playground/read-only.js':'src/playground/read-only.js',
 'playground/candidate-policy.js':'src/playground/candidate-policy.js',
 'playground/candidate-worker.js':'src/playground/candidate-worker.js'
});
const generated=['playground/candidate-allowlist.js','playground/worker-frame.html'];
export function sourceDigest(source){return createHash('sha256').update(JSON.stringify(normalizeSource('worker',source)),'utf8').digest('hex');}
export function candidateEntry(pin,doc,example,raw){
 if(doc?.id!==pin?.docId||doc.status!=='verified'||doc.kind!=='lab'||example?.mode!=='worker')throw Error('Unapproved candidate document/mode');
 const source=normalizeSource('worker',raw),sha256=sourceDigest(source);
 if(sha256!==pin.sha256)throw Error('Candidate source changed; review and repin required: '+example.id);
 return {docId:doc.id,sha256,source,version:POLICY_VERSION};
}
export function domCandidateEntry(pin,doc,example,raw){
 if(doc?.id!==pin?.docId||doc.status!=='verified'||doc.kind!=='lab'||example?.mode!=='iframe')throw Error('Unapproved DOM candidate document/mode');
 const source=normalizeSource('iframe',raw),sha256=createHash('sha256').update(JSON.stringify(source),'utf8').digest('hex');
 if(sha256!==pin.sha256)throw Error('DOM candidate source changed; review and repin required: '+example.id);
 return {docId:doc.id,sha256,source,version:domPolicyVersion(example.id),url:domRunnerUrl(example.id)};
}
export function domRunnerDocument(id,entry){
 if(entry.version!==domPolicyVersion(id))throw Error('DOM policy version mismatch');
 const media=entry.version===DOM_MEDIA_POLICY_VERSION?'blob:':"'none'";
 const script='('+candidateDomFrameMain.toString()+')('+JSON.stringify(CANDIDATE_PARENT)+','+JSON.stringify(id)+','+JSON.stringify(entry.source).replace(/</g,'\\u003c')+','+JSON.stringify(LIMITS)+',('+formatValue.toString()+'));';
 if(/<\/script/i.test(script))throw Error('Unsafe DOM bootstrap');
 const hash=s=>"'sha256-"+createHash('sha256').update(s,'utf8').digest('base64')+"'";
 const csp="default-src 'none'; script-src "+hash(script)+' '+hash(entry.source.js)+"; style-src 'unsafe-inline'; worker-src 'none'; connect-src 'none'; img-src 'none'; media-src "+media+"; font-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
 return {html:'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><title>固定DOM実験</title></head><body><script>'+script+'</script></body></html>\n',csp};
}
export function expectedCandidatePaths(base){return [...base,...Object.keys(CANDIDATE_EXTRA),...generated,...Object.keys(DOM_PINS).map(id=>'playground/dom/'+id+'.html')].sort();}
export function runnerDocument(){
 const script='('+candidateFrameMain.toString()+')('+JSON.stringify(CANDIDATE_PARENT)+','+JSON.stringify(LIMITS)+',('+formatValue.toString()+'),('+workerMain.toString()+'));';
 if(/<\/script/i.test(script))throw Error('Unsafe fixed bootstrap');
 const hash=createHash('sha256').update(script,'utf8').digest('base64');
 const csp="default-src 'none'; script-src 'sha256-"+hash+"' blob:; worker-src blob:; connect-src 'none'; img-src 'none'; media-src 'none'; font-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
 return {html:'<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+csp+'"><meta name="referrer" content="no-referrer"><title>隔離Worker候補</title></head><body><script>'+script+'</script></body></html>\n',csp};
}
async function paths(dir,prefix=''){
 const result=[];
 for(const item of await readdir(dir,{withFileTypes:true})){
  const name=prefix+item.name,full=resolve(dir,item.name);
  if(item.isSymbolicLink())throw Error('Symlink in candidate: '+name);
  if(item.isDirectory())result.push(...await paths(full,name+'/'));
  else if(item.isFile())result.push(name);
  else throw Error('Unsupported candidate file: '+name);
 }
 return result;
}
export async function buildCandidate(){
 // Generate a verified read-only base in a DIFFERENT directory; do not write dist.
 const {out,expected}=await build({candidateBase:true});
 if(out!==resolve(root,'dist-lab-candidate'))throw Error('Candidate path mismatch');
 const json=async p=>JSON.parse(await readFile(resolve(out,p),'utf8'));
 const allowlist=Object.create(null);
 for(const [id,pin] of Object.entries(CANDIDATE_PINS)){
  const doc=await json('data/content/'+pin.docId+'.json'),data=await json('data/lab-sources/'+pin.docId+'.json');
  if(data.id!==doc.id||!Object.hasOwn(data.examples,id))throw Error('Missing candidate source: '+id);
  allowlist[id]=candidateEntry(pin,doc,doc.examples.find(e=>e.id===id),data.examples[id]);
 }
 await mkdir(resolve(out,'playground/dom'),{recursive:true});
 for(const [id,pin] of Object.entries(DOM_PINS)){
  const doc=await json('data/content/'+pin.docId+'.json'),data=await json('data/lab-sources/'+pin.docId+'.json');
  if(data.id!==doc.id||!Object.hasOwn(data.examples,id))throw Error('Missing DOM candidate source: '+id);
  const entry=domCandidateEntry(pin,doc,doc.examples.find(e=>e.id===id),data.examples[id]);
  allowlist[id]=entry;
  await writeFile(resolve(out,'playground/dom/'+id+'.html'),domRunnerDocument(id,entry).html);
 }
 const write=(p,data)=>writeFile(resolve(out,p),data);
 for(const [dest,source] of Object.entries({...CANDIDATE_EXTRA,'playground/ui.js':'src/playground/candidate-ui.js'})){
  const full=resolve(root,source);
  if(!(await lstat(full)).isFile())throw Error('Unsafe candidate module: '+source);
  await write(dest,await readFile(full));
 }
 await write('playground/candidate-allowlist.js','export const CANDIDATE_ALLOWLIST=Object.freeze('+JSON.stringify(allowlist)+');\n');
 await write('playground/worker-frame.html',runnerDocument().html);
 const original=await readFile(resolve(out,'index.html'),'utf8');
 if(!original.includes("frame-src 'none'; worker-src 'none'"))throw Error('Missing read-only CSP baseline');
 const candidate=original.replace("frame-src 'none'; worker-src 'none'","frame-src "+[CANDIDATE_RUNNER,...Object.keys(DOM_PINS).map(domRunnerUrl)].join(' ')+"; worker-src 'none'");
 await write('index.html',candidate);
 assertPublicPaths(await paths(out),expectedCandidatePaths(expected));
 console.log('Local lab candidate only: '+Object.keys(allowlist).length+' pinned Worker/DOM examples; no Pages upload.');
 return {out,allowlist};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await buildCandidate();

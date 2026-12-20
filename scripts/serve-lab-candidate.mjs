// Local candidate preview only. Two distinct loopback hosts; runner serves only allowlisted fixed documents.
import {createServer} from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CANDIDATE_PARENT,CANDIDATE_PREFIX,CANDIDATE_RUNNER} from '../src/playground/candidate-policy.js';
import {DOM_PINS} from './lab-candidate-pins.mjs';
import {runnerDocument,domCandidateEntry,domRunnerDocument,expectedCandidatePaths} from './build-lab-candidate.mjs';
import {loadCorpus} from './validate.mjs';
import {publicData,expectedPublicPaths} from './build.mjs';
const root=await realpath(fileURLToPath(new URL('../dist-lab-candidate/',import.meta.url)));
const parentUrl=new URL(CANDIDATE_PARENT),runnerUrl=new URL(CANDIDATE_RUNNER);
// Match the validated corpus/build inventory, not whatever files happen to exist in dist.
const parentPaths=new Set(expectedCandidatePaths(expectedPublicPaths(publicData(await loadCorpus()).verified)).filter(p=>p!=='playground/worker-frame.html'&&!p.startsWith('playground/dom/')));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'};
const headers={'X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
function allowed(req,res,url){
 if(req.headers.host!==url.host){res.writeHead(421).end();return false;}
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405).end();return false;}
 return true;
}
const parent=createServer(async(req,res)=>{
 try{
  if(!allowed(req,res,parentUrl))return;
  const pathname=decodeURIComponent(new URL(req.url,parentUrl).pathname);
  if(!pathname.startsWith(CANDIDATE_PREFIX)){res.writeHead(404).end();return;}
  const requested=pathname.slice(CANDIDATE_PREFIX.length)||'index.html';
  if(!parentPaths.has(requested)){res.writeHead(404).end();return;}
  const target=resolve(root,requested),file=await realpath(target),rel=relative(root,file);
  if(file!==target||!rel||rel.startsWith('..')||isAbsolute(rel)||!Object.hasOwn(types,extname(file))||!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  const content=await readFile(file);
  res.writeHead(200,{...headers,'Content-Type':types[extname(file)]});res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
});
const runner=createServer(async(req,res)=>{
 try{
  if(!allowed(req,res,runnerUrl))return;
  let expected,path;
  if(req.url===runnerUrl.pathname){expected=runnerDocument();path='playground/worker-frame.html';}
  else{
   const match=/^\/dom\/(LAB-\d{2}-[a-z0-9-]+)\.html$/.exec(req.url);
   if(!match||!Object.hasOwn(DOM_PINS,match[1])){res.writeHead(404).end();return;}
   const id=match[1],pin=DOM_PINS[id],json=async p=>JSON.parse(await readFile(resolve(root,p),'utf8'));
   const doc=await json('data/content/'+pin.docId+'.json'),data=await json('data/lab-sources/'+pin.docId+'.json');
   if(data.id!==doc.id||!Object.hasOwn(data.examples,id))throw Error('Missing DOM candidate source');
   expected=domRunnerDocument(id,domCandidateEntry(pin,doc,doc.examples.find(e=>e.id===id),data.examples[id]));
   path='playground/dom/'+id+'.html';
  }
  const content=await readFile(resolve(root,path),'utf8');
  if(content!==expected.html)throw Error('Runner document differs from fixed build');
  res.writeHead(200,{...headers,'Content-Type':types['.html'],
   'Content-Security-Policy':expected.csp+'; frame-ancestors '+CANDIDATE_PARENT+'; sandbox allow-scripts',
   'Permissions-Policy':'geolocation=(), camera=(), microphone=(), accelerometer=(), gyroscope=(), magnetometer=(), payment=(), usb=()'});
  res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
});
const listen=(server,url)=>new Promise((ok,fail)=>{server.once('error',fail);server.listen(Number(url.port),url.hostname,ok);});
try{await Promise.all([listen(parent,parentUrl),listen(runner,runnerUrl)]);console.log('Local lab candidate: '+CANDIDATE_PARENT+CANDIDATE_PREFIX);}catch(error){parent.close();runner.close();throw error;}

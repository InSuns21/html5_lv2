// Local candidate preview only. Two distinct loopback hosts; runner serves exactly one fixed document.
import {createServer} from 'node:http';
import {readFile,realpath,stat} from 'node:fs/promises';
import {resolve,relative,isAbsolute,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CANDIDATE_PARENT,CANDIDATE_PREFIX,CANDIDATE_RUNNER} from '../src/playground/candidate-policy.js';
import {runnerDocument} from './build-lab-candidate.mjs';
const root=await realpath(fileURLToPath(new URL('../dist-lab-candidate/',import.meta.url)));
const parentUrl=new URL(CANDIDATE_PARENT),runnerUrl=new URL(CANDIDATE_RUNNER);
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
  const file=await realpath(resolve(root,pathname.slice(CANDIDATE_PREFIX.length)||'index.html')),rel=relative(root,file);
  if(!rel||rel.startsWith('..')||isAbsolute(rel)||rel==='playground/worker-frame.html'||!Object.hasOwn(types,extname(file))||!(await stat(file)).isFile()){res.writeHead(404).end();return;}
  const content=await readFile(file);
  res.writeHead(200,{...headers,'Content-Type':types[extname(file)]});res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
});
const runner=createServer(async(req,res)=>{
 try{
  if(!allowed(req,res,runnerUrl))return;
  if(req.url!==runnerUrl.pathname){res.writeHead(404).end();return;}
  const expected=runnerDocument(),content=await readFile(resolve(root,'playground/worker-frame.html'),'utf8');
  if(content!==expected.html)throw Error('Runner document differs from fixed build');
  res.writeHead(200,{...headers,'Content-Type':types['.html'],
   'Content-Security-Policy':expected.csp+'; frame-ancestors '+CANDIDATE_PARENT+'; sandbox allow-scripts',
   'Permissions-Policy':'geolocation=(), camera=(), microphone=(), accelerometer=(), gyroscope=(), magnetometer=(), payment=(), usb=()'});
  res.end(req.method==='HEAD'?undefined:content);
 }catch{res.writeHead(404).end();}
});
const listen=(server,url)=>new Promise((ok,fail)=>{server.once('error',fail);server.listen(Number(url.port),url.hostname,ok);});
try{await Promise.all([listen(parent,parentUrl),listen(runner,runnerUrl)]);console.log('Local lab candidate: '+CANDIDATE_PARENT+CANDIDATE_PREFIX);}catch(error){parent.close();runner.close();throw error;}

import {buildLabIntegration} from './lab-integration.mjs';
import {referenceIndex} from '../src/model.js';
import {mkdir,readFile,writeFile,rm,realpath,stat,readdir,lstat} from 'node:fs/promises';
import {resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadCorpus} from './validate.mjs';
import {validateCorpus} from './schema.mjs';
import {validateScopeDetail} from './scope-detail.mjs';
import {normalizeSource,LIMITS,SOURCE_KEYS} from '../src/playground/model.js';
const root=fileURLToPath(new URL('..',import.meta.url));
export const PUBLIC_STATIC=Object.freeze({
 'index.html':'src/index.html','styles.css':'src/styles.css','app.js':'src/app.js','model.js':'src/model.js','render.js':'src/render.js','syntax.js':'src/syntax.js',
 'prism.js':'node_modules/prismjs/prism.js','prism-license.txt':'node_modules/prismjs/LICENSE',
 'playground/ui.js':'src/playground/read-only.js','progress/model.js':'src/progress/model.js','progress/ui.js':'src/progress/ui.js','practice/model.js':'src/practice/model.js','practice/ui.js':'src/practice/ui.js'
});
const kinds=new Set(['lesson','reference','quiz','lab','cheatsheet','mock']);
const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
const blockKeys={
 paragraph:['text'],note:['text'],list:['items'],table:['headers','rows'],diagram:['text','alt'],code:['language','code','context','labId'],labLink:['text','labId'],
 cloze:['id','prompt','answer','reason','scopeDetailIds','sourceIds','relatedIds','labId']
};
function projectBlock(b){
 if(!Object.hasOwn(blockKeys,b.type))throw Error('Unsupported public block');
 return pick(b,['type','sourceIds','scopeDetailIds',...blockKeys[b.type]]);
}
function projectQuestion(q){
 const out=pick(q,['id','kind','stem','scope','sourceIds','testId','code','context']);
 if(q.kind==='short')Object.assign(out,pick(q,['acceptedAnswers','normalization','explanation']));
 else{
  out.options=q.options.map(o=>pick(o,['id','text']));out.correct=q.correct;
  out.rationales=Object.fromEntries(q.options.map(o=>[o.id,q.rationales[o.id]]));
 }
 return out;
}
function projectReferenceItem(i){
 const out=pick(i,['id','kind','name','summary','aliases','syntax','syntaxLanguage','constraints','notes','tags','relatedIds','sourceIds','scopeDetailIds']);
 if(i.parameters!==undefined)out.parameters=i.parameters.map(p=>pick(p,['name','type','required','defaultValue','description']));
 if(i.returns!==undefined)out.returns=pick(i.returns,['type','description']);
 if(i.value!==undefined)out.value=pick(i.value,['type','description','readOnly']);
 if(i.event!==undefined)out.event=pick(i.event,['type','target','description']);
 if(i.exceptions!==undefined)out.exceptions=i.exceptions.map(e=>pick(e,['name','condition']));
 if(i.example!==undefined)out.example=pick(i.example,['language','code','context','labId']);
 return out;
}
export function projectDocument(doc){
 if(!kinds.has(doc.kind)||doc.status!=='verified')throw Error('Unapproved public document');
 const out=pick(doc,['id','kind','title','status','scope','prerequisites','minutes']);
 out.sources=doc.sources.map(s=>pick(s,['id','title','url','checked']));
 if(doc.kind==='reference'){
  if(doc.referenceVersion!==2)throw Error('Unsupported reference version');
  out.referenceVersion=2;out.summary=doc.summary;
  out.sections=doc.sections.map(s=>({...pick(s,['id','title']),items:s.items.map(projectReferenceItem)}));
 }
 else if(['lesson','cheatsheet'].includes(doc.kind))out.sections=doc.sections.map(s=>({...pick(s,['id','title']),blocks:s.blocks.map(projectBlock)}));
 else if(['quiz','mock'].includes(doc.kind))out.questions=doc.questions.map(projectQuestion);
 else if(doc.kind==='lab')out.examples=doc.examples.map(e=>({...pick(e,['id','title','mode','source','context','requirements','reset','expected','sourceRefs']),test:pick(e.test,['method','status','evidence'])}));
 return out;
}
export function publicData(corpus){
 const verified=new Map(corpus.documents.filter(d=>kinds.has(d.kind)&&d.status==='verified'&&corpus.states[d.id]==='plan_done').map(d=>[d.id,projectDocument(d)]));
 const terms=new Map();
 for(const d of corpus.details?.items??[]){
  for(const id of [...d.lessonIds,d.referenceId,d.cheatsheetId,...d.quizIds,...d.labIds]){
   if(!terms.has(id))terms.set(id,new Set());
   for(const term of d.terms)terms.get(id).add(term);
  }
 }
 const entries=corpus.tasks.filter(t=>kinds.has(t.kind)).map(t=>({id:t.id,kind:t.kind,title:verified.get(t.id)?.title??t.title,scope:t.scope??[],ready:verified.has(t.id),terms:[...(terms.get(t.id)??[])],referenceItems:referenceIndex(verified.get(t.id))}));
 const scopes=corpus.coverage.items.map(({id,domain,group,title,weight})=>({id,domain,group,title,weight}));
 const labTargets=Object.fromEntries([...verified.values()].filter(d=>d.kind==='lab').flatMap(d=>d.examples.map(e=>[e.id,d.id])));
 return {verified,catalog:{version:1,entries,scopes,labTargets,labIntegration:buildLabIntegration(verified).links}};
}
export function expectedPublicPaths(verified){
 const paths=[...Object.keys(PUBLIC_STATIC),'.nojekyll','data/catalog.json'];
 for(const [id,d] of verified){
  if(!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(id))throw Error('Unsafe document ID');
  paths.push('data/content/'+id+'.json');if(d.kind==='lab')paths.push('data/lab-sources/'+id+'.json');
 }
 return paths.sort();
}
export function assertPublicPaths(actual,expected){
 const a=[...actual].sort(),b=[...expected].sort();
 if(a.length!==b.length||a.some((p,i)=>p!==b[i]))throw Error('Public file allowlist mismatch: '+JSON.stringify({unexpected:a.filter(p=>!b.includes(p)),missing:b.filter(p=>!a.includes(p))}));
}
async function walk(dir,prefix=''){
 const out=[];
 for(const e of await readdir(dir,{withFileTypes:true})){
  const name=prefix+e.name,full=resolve(dir,e.name);
  if(e.isSymbolicLink())throw Error('Symlink in public artifact: '+name);
  if(e.isDirectory())out.push(...await walk(full,name+'/'));
  else if(e.isFile())out.push(name);
  else throw Error('Unsupported artifact file: '+name);
 }
 return out;
}
const inside=(base,file)=>{const rel=relative(base,file);return rel&&!rel.startsWith('..')&&!isAbsolute(rel);};
const csp="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-src 'none'; worker-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
export async function build({candidateBase=false}={}){
 if(typeof candidateBase!=='boolean')throw Error('Invalid build target');
 const corpus=await loadCorpus(),errors=validateCorpus(corpus);
 if(corpus.details)errors.push(...validateScopeDetail(corpus.details,corpus.coverage,corpus.tasks));
 if(corpus.states['AUDIT-SECURITY']!=='plan_done'||!corpus.details)errors.push('Public build requires security audit and scope ledger');
 if(errors.length)throw Error(errors.join('\n'));
 const {verified,catalog}=publicData(corpus),expected=expectedPublicPaths(verified),out=resolve(root,candidateBase?'dist-lab-candidate':'dist');
 const realRoot=await realpath(root);
 await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true});
 const write=async(path,data)=>{const target=resolve(out,path);if(!inside(out,target))throw Error('Unsafe output path');await mkdir(resolve(target,'..'),{recursive:true});await writeFile(target,data);};
 const json=(p,d)=>write(p,JSON.stringify(d)+'\n');
 for(const [dest,source] of Object.entries(PUBLIC_STATIC)){
  const path=resolve(root,source),actual=await realpath(path);
  if(!inside(realRoot,actual)||!(await lstat(path)).isFile())throw Error('Unsafe static asset: '+source);
  let data=await readFile(actual);
  if(dest==='index.html'){
   const html=data.toString('utf8');
   if(!html.includes('<meta charset="utf-8">'))throw Error('Missing HTML security policy insertion point');
   data=html.replace('<meta charset="utf-8">','<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="'+csp+'">\n  <meta name="referrer" content="no-referrer">');
  }
  await write(dest,data);
 }
 await write('.nojekyll','');
 await json('data/catalog.json',catalog);
 for(const [id,d] of verified){
  await json('data/content/'+id+'.json',d);
  if(d.kind!=='lab')continue;
  const task=corpus.tasks.find(t=>t.id===id),base=await realpath(resolve(root,task.asset)),examples=Object.create(null);
  const contentRoot=await realpath(resolve(root,'content'));
  if(!inside(contentRoot,base))throw Error('Lab directory outside content');
  for(const e of d.examples){
   if(!['worker','iframe'].includes(e.mode))continue;
   const source=Object.create(null);
   for(const [key,path] of Object.entries(e.source)){
    if(!SOURCE_KEYS.includes(key)||!corpus.files.has(task.asset+path))throw Error(e.id+': unapproved source');
    const candidate=resolve(base,path),full=await realpath(candidate);
    if(!inside(base,full)||!(await lstat(candidate)).isFile()||(await stat(full)).size>LIMITS.source)throw Error(e.id+': unsafe lab source');
    source[key]=await readFile(full,'utf8');
   }
   normalizeSource(e.mode,source);examples[e.id]=source;
  }
  await json('data/lab-sources/'+id+'.json',{id,examples});
 }
 assertPublicPaths(await walk(out),expected);
 if(await readFile(resolve(out,'playground/ui.js'),'utf8')!==await readFile(resolve(root,'src/playground/read-only.js'),'utf8'))throw Error('Public playground must be read-only');
 console.log('Public artifact verified: '+expected.length+' files, '+verified.size+' approved documents (dist).');
 return {out,expected,catalog};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await build();

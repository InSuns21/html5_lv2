import {buildLabIntegration} from './lab-integration.mjs';
import {referenceIndex} from '../src/model.js';
import { mkdir, readFile, writeFile, copyFile, rm, realpath, stat } from 'node:fs/promises';
import { resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCorpus } from './validate.mjs';
import { validateCorpus } from './schema.mjs';
import { validateScopeDetail } from './scope-detail.mjs';
import {normalizeSource,LIMITS,SOURCE_KEYS} from '../src/playground/model.js';
const root=fileURLToPath(new URL('..',import.meta.url)), out=resolve(root,'.build/site');
const corpus=await loadCorpus(), errors=validateCorpus(corpus);
if(corpus.details)errors.push(...validateScopeDetail(corpus.details,corpus.coverage,corpus.tasks));
if(errors.length)throw new Error(errors.join('\n'));
await rm(out,{recursive:true,force:true});
await mkdir(resolve(out,'data/content'),{recursive:true});
await mkdir(resolve(out,'data/lab-sources'),{recursive:true});
await mkdir(resolve(out,'playground'),{recursive:true});
await mkdir(resolve(out,'progress'),{recursive:true});
await mkdir(resolve(out,'practice'),{recursive:true});
const kinds=new Set(['lesson','reference','quiz','lab','cheatsheet','mock']);
const verified=new Map(corpus.documents.filter(d=>d.status==='verified'&&corpus.states[d.id]==='plan_done').map(d=>[d.id,d]));
const terms=new Map();
for(const d of corpus.details?.items??[]){
 for(const id of [...d.lessonIds,d.referenceId,d.cheatsheetId,...d.quizIds,...d.labIds]){
  if(!terms.has(id))terms.set(id,new Set());
  for(const term of d.terms)terms.get(id).add(term);
 }
}
const entries=corpus.tasks.filter(t=>kinds.has(t.kind)).map(t=>({
 id:t.id,kind:t.kind,title:verified.get(t.id)?.title??t.title,scope:t.scope??[],ready:verified.has(t.id),terms:[...(terms.get(t.id)??[])],referenceItems:referenceIndex(verified.get(t.id))
}));
const scopes=corpus.coverage.items.map(({id,domain,group,title,weight})=>({id,domain,group,title,weight}));
await writeFile(resolve(out,'data/catalog.json'),JSON.stringify({version:1,entries,scopes,labIntegration:buildLabIntegration(verified).links,labTargets:Object.fromEntries([...verified.values()].filter(d=>d.kind==='lab').flatMap(d=>d.examples.map(e=>[e.id,d.id])))})+'\n');
for(const [id,d] of verified)await writeFile(resolve(out,'data/content',id+'.json'),JSON.stringify(d)+'\n');
// Local preview only: approved lab source is serialized as JSON text, never copied as executable files.
for(const [id,doc] of verified){
 if(doc.kind!=='lab')continue;
 const task=corpus.tasks.find(t=>t.id===id), base=resolve(root,task.asset), examples=Object.create(null);
 for(const e of doc.examples){
  if(!['worker','iframe'].includes(e.mode))continue;
  const source=Object.create(null);
  for(const [key,path] of Object.entries(e.source)){
   if(!SOURCE_KEYS.includes(key)||!corpus.files.has(task.asset+path))throw new Error(e.id+': unapproved source');
   const full=await realpath(resolve(base,path)), rel=relative(base,full);
   if(!rel||rel.startsWith('..')||isAbsolute(rel)||(await stat(full)).size>LIMITS.source)throw new Error(e.id+': unsafe or oversized lab source');
   source[key]=await readFile(full,'utf8');
  }
  normalizeSource(e.mode,source);examples[e.id]=source;
 }
 await writeFile(resolve(out,'data/lab-sources',id+'.json'),JSON.stringify({id,examples})+'\n');
}
// Explicit preview allowlist. Repository metadata is not copied.
for(const file of ['index.html','styles.css','app.js','model.js','render.js','syntax.js'])await copyFile(resolve(root,'src',file),resolve(out,file));
await copyFile(resolve(root,'node_modules/prismjs/prism.js'),resolve(out,'prism.js'));
await copyFile(resolve(root,'node_modules/prismjs/LICENSE'),resolve(out,'prism-license.txt'));
for(const file of ['model.js','sandbox.js','ui.js','read-only.js','worker-runtime.js','editor-ui.js'])await copyFile(resolve(root,'src/playground',file),resolve(out,'playground',file));
for(const file of ['model.js','ui.js'])await copyFile(resolve(root,'src/progress',file),resolve(out,'progress',file));
for(const file of ['model.js','ui.js'])await copyFile(resolve(root,'src/practice',file),resolve(out,'practice',file));
console.log('Local preview generated at .build/site (not deployed).');

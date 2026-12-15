import { mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCorpus } from './validate.mjs';
import { validateCorpus } from './schema.mjs';
import { validateScopeDetail } from './scope-detail.mjs';
const root=fileURLToPath(new URL('..',import.meta.url)), out=resolve(root,'.build/site');
const corpus=await loadCorpus(), errors=validateCorpus(corpus);
if(corpus.details)errors.push(...validateScopeDetail(corpus.details,corpus.coverage,corpus.tasks));
if(errors.length)throw new Error(errors.join('\n'));
await rm(out,{recursive:true,force:true});
await mkdir(resolve(out,'data/content'),{recursive:true});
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
 id:t.id,kind:t.kind,title:verified.get(t.id)?.title??t.title,scope:t.scope??[],ready:verified.has(t.id),terms:[...(terms.get(t.id)??[])]
}));
const scopes=corpus.coverage.items.map(({id,domain,group,title,weight})=>({id,domain,group,title,weight}));
await writeFile(resolve(out,'data/catalog.json'),JSON.stringify({version:1,entries,scopes})+'\n');
for(const [id,d] of verified)await writeFile(resolve(out,'data/content',id+'.json'),JSON.stringify(d)+'\n');
// Explicit preview allowlist. Executable lab source and repository metadata are not copied.
for(const file of ['index.html','styles.css','app.js','model.js','render.js'])await copyFile(resolve(root,'src',file),resolve(out,file));
console.log('Local preview generated at .build/site (not deployed).');

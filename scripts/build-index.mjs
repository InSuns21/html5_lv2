import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadCorpus } from './validate.mjs';
import { validateCorpus } from './schema.mjs';
// Internal, non-public index. INFRA-PAGES owns the eventual release allowlist.
const corpus=await loadCorpus(), errors=validateCorpus(corpus);
if(errors.length) throw new Error(errors.join('\n'));
const docs=new Map(corpus.documents.map(d=>[d.id,d]));
const entries=corpus.tasks.filter(t=>docs.get(t.id)?.status==='verified'&&corpus.states[t.id]==='plan_done').map(t=>({id:t.id,kind:t.kind,title:docs.get(t.id).title,scope:docs.get(t.id).scope,path:t.kind==='lab'?t.asset+'index.json':t.asset}));
const dir=resolve(new URL('../.build/',import.meta.url).pathname);
await mkdir(dir,{recursive:true});
await writeFile(resolve(dir,'index.json'),JSON.stringify({version:1,entries},null,2)+'\n');
console.log('Indexed '+entries.length+' verified documents (not published).');

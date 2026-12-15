import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validateCorpus } from './schema.mjs';
import { validateScopeDetail } from './scope-detail.mjs';
const root = fileURLToPath(new URL('..', import.meta.url));
const read = async path => JSON.parse(await readFile(resolve(root,path),'utf8'));
const exists = async path => { try { return (await stat(resolve(root,path))).isFile(); } catch(e) { if(e.code==='ENOENT') return false; throw e; } };
export async function loadCorpus() {
  const tasks=await read('plan/tasks.json'), coverage=await read('plan/coverage.json');
  const details=await exists('plan/scope-detail.json') ? await read('plan/scope-detail.json') : null;
  const states={}, documents=[], files=new Set();
  const dirs=['plan','plan_progress','plan_done'];
  const listings=await Promise.all(dirs.map(d=>readdir(resolve(root,d))));
  for (const t of tasks) {
    const found=dirs.filter((_,i)=>listings[i].includes(t.id+'.md'));
    states[t.id]=found.length===1?found[0]:null;
    if (!['lesson','reference','quiz','lab','cheatsheet','mock'].includes(t.kind)) continue;
    const path=t.kind==='lab'?t.asset+'index.json':t.asset;
    if(await exists(path)) {
      const doc=await read(path);
      if(doc.id!==t.id) throw new Error(path+': ID must be '+t.id);
      documents.push(doc);
      if(t.kind==='lab') for(const e of doc.examples??[]) for(const name of Object.values(e.source??{})) {
        if(typeof name==='string' && /^[A-Za-z0-9_./-]+$/.test(name) && !name.split('/').some(x=>x==='..'||x===''||x==='.')) {
          if(await exists(t.asset+name)) files.add(t.asset+name);
        }
      }
    }
  }
  return {tasks,coverage,details,documents,states,files};
}
export async function main() {
  const corpus=await loadCorpus(), errors=validateCorpus(corpus);
  if(corpus.details) errors.push(...validateScopeDetail(corpus.details,corpus.coverage,corpus.tasks));
  if(corpus.states['INFRA-SCOPE']==='plan_done'&&!corpus.details) errors.push('INFRA-SCOPE: scope-detail.json missing');
  if(errors.length) { console.error(errors.join('\n')); process.exitCode=1; }
  else console.log('Validated '+corpus.tasks.length+' tasks; '+corpus.documents.length+' content documents.');
}
if(process.argv[1] && pathToFileURL(resolve(process.argv[1])).href===import.meta.url) await main();

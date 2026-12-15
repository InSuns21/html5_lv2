// Scope-specific integrity checks. The official list is manually reviewed; this checks its mappings.
export function validateScopeDetail(detail, coverage, tasks) {
 const errors=[], ok=(v,msg)=>{if(!v)errors.push(msg);};
 const taskMap=new Map(tasks.map(t=>[t.id,t]));
 const scopeMap=new Map(coverage.items.map(s=>[s.id,s]));
 const sourceIds=new Set((detail.sources??[]).map(s=>s.id));
 ok(detail.version===coverage.version,'scope version mismatch');
 ok(detail.weightTotal===coverage.weightTotal,'scope weight mismatch');
 ok(detail.sections.length===scopeMap.size,'scope section count mismatch');
 const sectionIds=new Set();
 for(const s of detail.sections){
  ok(scopeMap.has(s.scope)&&!sectionIds.has(s.scope),'invalid/duplicate section '+s.scope);sectionIds.add(s.scope);
  ok(s.weight===scopeMap.get(s.scope)?.weight,'wrong scope weight '+s.scope);
  ok(typeof s.skill==='string'&&s.skill.trim().length>0,'missing skill '+s.scope);
  ok(Array.isArray(s.questionFormats)&&s.questionFormats.length>0&&s.questionFormats.includes('knowledge')&&s.questionFormats.every(x=>['knowledge','code','short'].includes(x)),'invalid question formats '+s.scope);
 }
 const seen=new Set(), covered=new Set();
 for(const d of detail.items){
  const s=scopeMap.get(d.scope);
  ok(s&&!seen.has(d.id)&&d.id.startsWith(d.scope+'-'),'invalid/duplicate detail '+d.id);seen.add(d.id);covered.add(d.scope);
  ok(typeof d.objective==='string'&&d.objective.trim().length>0,'missing objective '+d.id);
  ok(Array.isArray(d.terms)&&d.terms.length>0&&d.terms.every(x=>typeof x==='string'&&x.trim().length>0),'missing terms '+d.id);
  ok(sourceIds.has(d.sourceId),'unknown source '+d.id);
  ok(d.referenceId===s?.referenceId&&d.cheatsheetId===s?.cheatsheetId,'incorrect ref/cheat '+d.id);
  ok(Array.isArray(d.lessonIds)&&d.lessonIds.length>0&&d.lessonIds.every(x=>s?.lessonIds.includes(x)&&taskMap.get(x)?.kind==='lesson'),'incorrect lesson '+d.id);
  ok(Array.isArray(d.quizIds)&&d.quizIds.length===d.lessonIds.length&&d.quizIds.every(x=>taskMap.get(x)?.kind==='quiz'&&d.lessonIds.includes(x.replace('QUIZ-','DAY-'))),'incorrect quiz '+d.id);
  ok(Array.isArray(d.labIds)&&d.labIds.every(x=>taskMap.get(x)?.kind==='lab'&&d.lessonIds.includes(x.replace('LAB-','DAY-'))),'incorrect lab '+d.id);
  ok(Array.isArray(d.legacyTerms),'missing legacy marker '+d.id);
  ok(d.status==='allocated_not_verified','unexpected proof status '+d.id);
 }
 for(const key of scopeMap.keys())ok(covered.has(key)&&sectionIds.has(key),'missing scope '+key);
 return errors;
}

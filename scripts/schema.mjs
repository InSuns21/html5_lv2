import {normalizationLabels,normalizeAnswer} from '../src/practice/model.js';
// Shared, dependency-free content contract. No HTML or code is evaluated here.
export function validateCorpus({tasks, coverage, details = null, documents, states, files = null}) {
  const errors = [];
  const check = (ok, at, msg) => { if (!ok) errors.push(at + ': ' + msg); };
  const obj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const str = v => typeof v === 'string' && v.trim().length > 0;
  const id = v => str(v) && /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v);
  const list = (v, at, nonempty = false) => {
    check(Array.isArray(v) && (!nonempty || v.length > 0), at, 'expected ' + (nonempty ? 'nonempty ' : '') + 'array');
    return Array.isArray(v) ? v : [];
  };
  const unique = (values, at) => check(new Set(values).size === values.length, at, 'duplicate values');
  const ids = (v, at, nonempty = false) => {
    const a = list(v, at, nonempty);
    a.forEach(x => check(id(x), at, 'invalid ID'));
    unique(a, at);
    return a;
  };
  const taskMap = new Map();
  const kinds = new Set(['infra','audit','lesson','reference','quiz','lab','cheatsheet','mock']);
  for (const t of list(tasks, 'tasks', true)) {
    if (!obj(t)) { check(false, 'tasks', 'invalid task'); continue; }
    check(id(t.id) && !taskMap.has(t.id), 'tasks', 'invalid or duplicate task ID');
    check(kinds.has(t.kind) && str(t.title) && str(t.asset), t.id, 'invalid task metadata');
    taskMap.set(t.id, t);
  }
  for (const t of taskMap.values()) {
    const deps = ids(t.dependencies, t.id + '.dependencies');
    for (const d of deps) check(taskMap.has(d) && d !== t.id, t.id, 'unknown or self dependency ' + d);
    check(['plan','plan_progress','plan_done'].includes(states[t.id]), t.id, 'exactly one plan state required');
    if (states[t.id] !== 'plan') for (const d of deps) check(states[d] === 'plan_done', t.id, 'unfinished dependency ' + d);
  }
  const visiting = new Set(), visited = new Set();
  function visit(key) {
    if (visiting.has(key)) { check(false, key, 'dependency cycle'); return; }
    if (visited.has(key) || !taskMap.has(key)) return;
    visiting.add(key);
    for (const d of taskMap.get(key).dependencies || []) visit(d);
    visiting.delete(key); visited.add(key);
  }
  for (const key of taskMap.keys()) visit(key);
  const scopes = new Set(list(coverage?.items, 'coverage.items', true).map(x => x?.id));
  const detailMap = new Map();
  if (details !== null) {
    for (const d of list(details.items, 'scope-detail.items', true)) {
      if (!obj(d)) { check(false, 'scope-detail', 'invalid detail'); continue; }
      check(id(d.id) && !detailMap.has(d.id) && scopes.has(d.scope), 'scope-detail', 'invalid or duplicate detail ID/scope');
      detailMap.set(d.id, d.scope);
    }
  }
  const allIds = new Set(), labIds = new Set(), docIds = new Set(), links = [], referenceItemIds = new Set(), referenceLinks = [];
  const register = (key, at) => {
    check(id(key) && !allIds.has(key), at, 'invalid or duplicate stable ID ' + key);
    allIds.add(key);
  };
  function refs(v, at, sourceSet, required = true) {
    for (const key of ids(v, at, required)) check(sourceSet.has(key), at, 'unknown source ' + key);
  }
  function scopeRefs(v, at, allowed) {
    for (const key of ids(v, at)) check(scopes.has(key) && (!allowed || allowed.includes(key)), at, 'unknown/out-of-scope ' + key);
  }
  function related(v, at, required = false, labOnly = false) {
    for (const key of ids(v, at, required)) links.push({key,at,labOnly});
  }
  function detailRefs(v, at, allowed, required = true) {
    for (const key of ids(v, at, required)) {
      check(details !== null && detailMap.has(key) && allowed.includes(detailMap.get(key)), at, 'unknown/out-of-scope detail ' + key);
    }
  }
  function sourceSet(doc, at) {
    const set = new Set();
    for (const s of list(doc.sources, at + '.sources', true)) {
      if (!obj(s)) { check(false, at, 'invalid source'); continue; }
      let validURL = false;
      try { validURL = new URL(s.url).protocol === 'https:'; } catch {}
      check(id(s.id) && !set.has(s.id) && str(s.title) && validURL, at, 'invalid or duplicate source');
      const date = typeof s.checked === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s.checked) ? new Date(s.checked) : null;
      check(date && !Number.isNaN(date.valueOf()) && date.toISOString().slice(0,10) === s.checked, at, 'invalid source checked date');
      set.add(s.id);
    }
    return set;
  }
  const docKinds = new Set(['lesson','reference','quiz','lab','cheatsheet','mock']);
  for (const doc of list(documents, 'documents')) {
    if (!obj(doc)) { check(false,'documents','invalid document'); continue; }
    const at = doc.id;
    register(at, at); docIds.add(at);
    const t = taskMap.get(at);
    check(t && docKinds.has(t.kind) && t.kind === doc.kind, at, 'task/kind mismatch');
    check(str(doc.title) && ['draft','verified'].includes(doc.status), at, 'title/status required');
    if (states[at] === 'plan_done') check(doc.status === 'verified', at, 'done document must be verified');
    scopeRefs(doc.scope, at + '.scope', t?.scope);
    if (t?.scope) check(t.scope.every(s => Array.isArray(doc.scope) && doc.scope.includes(s)), at, 'assigned scope missing');
    const scope = Array.isArray(doc.scope) ? doc.scope : [];
    related(doc.prerequisites, at + '.prerequisites');
    const sources = sourceSet(doc, at);
    const checkBlock = (b, loc, cheat) => {
      if (!obj(b)) { check(false,loc,'invalid block'); return; }
      switch (b.type) {
        case 'paragraph': case 'note': check(str(b.text),loc,'text required'); break;
        case 'list': list(b.items,loc,true).forEach(x=>check(str(x),loc,'text list item required')); break;
        case 'table': {
          const cols = list(b.headers,loc,true);
          cols.forEach(x=>check(str(x),loc,'header required'));
          list(b.rows,loc,true).forEach(row=>check(Array.isArray(row)&&row.length===cols.length&&row.every(str),loc,'table row mismatch'));
          break;
        }
        case 'diagram': check(str(b.text)&&str(b.alt),loc,'diagram text and alternative required'); break;
        case 'code': check(str(b.language)&&str(b.code)&&str(b.context),loc,'code/language/context required'); if (b.labId !== undefined) related([b.labId],loc,true,true); break;
        case 'labLink': related([b.labId],loc,true,true); check(str(b.text),loc,'link text required'); break;
        case 'cloze': {
          check(cheat,loc,'cloze only allowed in cheatsheets');
          register(b.id,loc);
          check(str(b.prompt)&&str(b.answer)&&str(b.reason),loc,'prompt, answer and reason required');
          check(!('text' in b) && !('html' in b),loc,'use separate prompt and answer, not embedded HTML');
          detailRefs(b.scopeDetailIds,loc,scope);
          refs(b.sourceIds,loc,sources);
          related(b.relatedIds,loc,true);
          if (b.labId !== undefined) related([b.labId],loc,true,true);
          break;
        }
        default: check(false,loc,'unknown block type ' + b.type);
      }
      if (b.sourceIds !== undefined && b.type !== 'cloze') refs(b.sourceIds,loc,sources);
      if (b.scopeDetailIds !== undefined && b.type !== 'cloze') detailRefs(b.scopeDetailIds,loc,scope,false);
    };
    if (doc.referenceVersion !== undefined) check(doc.kind==='reference' && doc.referenceVersion===2,at,'unsupported reference version');
    if (doc.kind==='reference' && doc.referenceVersion===2) {
      check(str(doc.summary),at,'reference summary required');
      const covered=new Set(), names=new Set();
      const kinds=new Set(['interface','constructor','method','property','event','concept','syntax','operator','rule','header']);
      const strings=(v,p)=>{const a=list(v,p);a.forEach(x=>check(str(x),p,'text required'));unique(a,p);return a;};
      const fields=(v,p,keys)=>check(obj(v)&&keys.every(k=>str(v[k])),p,'required structured fields: '+keys.join(', '));
      for(const section of list(doc.sections,at+'.sections',true)){
        if(!obj(section)){check(false,at,'invalid reference section');continue;}
        register(section.id,at);check(str(section.title),section.id,'section title required');
        check(!Object.hasOwn(section,'blocks'),section.id,'v2 section must use items, not blocks');
        for(const item of list(section.items,section.id+'.items',true)){
          if(!obj(item)){check(false,section.id,'invalid reference item');continue;}
          const p=item.id;
          register(p,section.id);referenceItemIds.add(p);
          check(typeof p==='string'&&p.startsWith(at+'-'),p,'item ID must be prefixed by document ID');
          check(kinds.has(item.kind)&&str(item.name)&&str(item.summary),p,'kind, qualified name and summary required');
          const nameKey=item.kind+':'+item.name;
          check(!names.has(nameKey),p,'duplicate reference name/kind');names.add(nameKey);
          strings(item.aliases,p+'.aliases');strings(item.constraints,p+'.constraints');
          if(item.notes!==undefined)strings(item.notes,p+'.notes');
          if(item.tags!==undefined){
            for(const tag of strings(item.tags,p+'.tags'))check(['deprecated','obsolete','legacy','supplement','environment-dependent'].includes(tag),p,'unknown reference tag');
            if(Array.isArray(item.tags)&&item.tags.length)check(Array.isArray(item.constraints)&&item.constraints.length>0,p,'tag needs explanatory constraint');
          }
          const callable=['constructor','method'].includes(item.kind), property=item.kind==='property', event=item.kind==='event';
          const needsSyntax=callable||property||event||['syntax','operator','header'].includes(item.kind);
          if(needsSyntax||item.syntax!==undefined)check(str(item.syntax)&&str(item.syntaxLanguage),p,'syntax and syntaxLanguage required');
          else check(item.syntaxLanguage===undefined,p,'syntaxLanguage without syntax');
          if(callable){
            const ps=list(item.parameters,p+'.parameters');
            unique(ps.map(a=>a?.name),p+'.parameters');
            for(const a of ps){
              fields(a,p,['name','type','description']);
              if(!obj(a))continue;
              check(typeof a.required==='boolean',p,'parameter required flag');
              if(a.defaultValue!==undefined)check(!a.required&&str(a.defaultValue),p,'default only for optional parameter');
            }
            fields(item.returns,p,['type','description']);
          }else check(item.parameters===undefined&&item.returns===undefined,p,'parameters/returns only for callable items');
          if(property){fields(item.value,p,['type','description']);check(typeof item.value?.readOnly==='boolean',p,'property readOnly flag required');}
          else check(item.value===undefined,p,'value only for property');
          if(event)fields(item.event,p,['type','target','description']);
          else check(item.event===undefined,p,'event only for event kind');
          if(callable||item.exceptions!==undefined){
            check(callable||property||['syntax','operator','rule'].includes(item.kind),p,'exceptions not applicable');
            for(const e of list(item.exceptions,p+'.exceptions'))fields(e,p,['name','condition']);
          }
          if(callable||property||event||item.example!==undefined){
            fields(item.example,p,['language','code','context']);
            if(item.example?.labId!==undefined){
              check(taskMap.get(item.example.labId)?.kind==='lab',p,'example labId must be lab document ID');
            }
          }
          refs(item.sourceIds,p,sources);
          detailRefs(item.scopeDetailIds,p,scope);
          if(Array.isArray(item.scopeDetailIds))for(const d of item.scopeDetailIds)covered.add(d);
          for(const key of ids(item.relatedIds,p+'.relatedIds',true))referenceLinks.push({key,at:p});
        }
      }
      for(const [key,group] of detailMap)if(scope.includes(group))check(covered.has(key),at,'uncovered reference detail '+key);
    } else if (['lesson','reference','cheatsheet'].includes(doc.kind)) {
      let clozeCount = 0;
      for (const s of list(doc.sections,at+'.sections',true)) {
        if (!obj(s)) { check(false,at,'invalid section'); continue; }
        register(s.id,at); check(str(s.title),s.id,'section title required');
        for (const b of list(s.blocks,s.id+'.blocks',true)) {
          if (b?.type === 'cloze') clozeCount++;
          checkBlock(b,s.id,doc.kind==='cheatsheet');
        }
      }
      if (doc.kind==='cheatsheet') check(clozeCount>0,at,'at least one cloze required');
    } else if (['quiz','mock'].includes(doc.kind)) {
      const q = list(doc.questions,at+'.questions',true);
      check(doc.kind==='mock' ? q.length===t?.count && doc.minutes===t?.minutes : q.length >= (t?.minQuestions ?? 10),at,'question count/time mismatch');
      for (const item of q) {
        if (!obj(item)) { check(false,at,'invalid question'); continue; }
        register(item.id,at); const p = item.id;
        check(str(item.stem),p,'stem required');
        scopeRefs(item.scope,p+'.scope',scope.length?scope:undefined);
        check(Array.isArray(item.scope)&&item.scope.length>0,p,'question scope required');
        refs(item.sourceIds,p,sources);
        if (item.testId !== undefined) related([item.testId],p,true,true);
        if (item.code !== undefined || item.kind === 'code') check(str(item.code)&&str(item.context),p,'code context required');
        if (item.kind==='short') {
          const a=list(item.acceptedAnswers,p,true); a.forEach(x=>check(str(x),p,'accepted answer must be text'));
          unique(a,p); check(typeof item.normalization==='string'&&Object.hasOwn(normalizationLabels,item.normalization)&&str(item.explanation),p,'known normalization and explanation required');
          if(a.every(str)&&typeof item.normalization==='string'&&Object.hasOwn(normalizationLabels,item.normalization)) check(a.every(x=>normalizeAnswer(x,item.normalization).length>0),p,'empty normalized answer');
        } else {
          check(['single','multiple','code'].includes(item.kind),p,'unknown question kind');
          const opts = list(item.options,p,true);
          const optionIds = opts.map(o=>o?.id);
          check(opts.length>=2,p,'at least two options');
          unique(optionIds,p);
          for (const o of opts) check(obj(o)&&id(o.id)&&str(o.text)&&str(item.rationales?.[o.id]),p,'option and rationale required');
          const correct = ids(item.correct,p+'.correct',true);
          check(correct.every(x=>optionIds.includes(x)),p,'unknown correct option');
          if (item.kind==='single' || item.kind==='code') check(correct.length===1,p,'one correct option required');
        }
      }
    } else if (doc.kind==='lab') {
      const examples = list(doc.examples,at+'.examples',true);
      check(examples.length >= (t?.targetExamples ?? 1),at,'insufficient examples');
      for (const e of examples) {
        if (!obj(e)) { check(false,at,'invalid example'); continue; }
        register(e.id,at); labIds.add(e.id);
        check(['worker','iframe','local','device','legacy'].includes(e.mode),e.id,'invalid execution mode');
        check(obj(e.source) && Object.keys(e.source).length > 0,e.id,'source path map required');
        if(e.mode==='worker') check(obj(e.source)&&Object.keys(e.source).length===1&&Object.hasOwn(e.source,'js'),e.id,'worker source must contain js only');
        if(e.mode==='iframe') check(obj(e.source)&&Object.keys(e.source).every(k=>['html','css','js'].includes(k)),e.id,'iframe source keys must be html/css/js');
        for (const path of Object.values(e.source || {})) {
          const safe = str(path) && /^[A-Za-z0-9_./-]+$/.test(path) && !path.split('/').some(x=>x==='..'||x===''||x==='.');
          check(safe && (!files || files.has(t?.asset + path)),e.id,'missing or unsafe source path '+path);
        }
        check(str(e.context)&&str(e.reset)&&obj(e.expected),e.id,'context/reset/expected required');
        list(e.requirements,e.id).forEach(x=>check(str(x),e.id,'requirement text required'));
        refs(e.sourceRefs,e.id,sources);
        check(obj(e.test)&&str(e.test.method)&&['pending','passed','manual','unavailable'].includes(e.test.status),e.id,'test method/status required');
        if (doc.status==='verified') check(e.test?.status!=='pending'&&str(e.test?.evidence),e.id,'verified lab needs test evidence');
        if (e.mode==='legacy') check(e.test?.status==='unavailable' || e.test?.status==='manual',e.id,'legacy must not be claimed as modern execution');
      }
    }
  }
  for (const t of taskMap.values()) if (states[t.id]==='plan_done' && docKinds.has(t.kind)) check(docIds.has(t.id),t.id,'completed document missing');
  for (const {key,at,labOnly} of links) {
    const target = taskMap.get(key);
    check((target && docKinds.has(target.kind) && (!labOnly || target.kind==='lab')) || (allIds.has(key) && (!labOnly || labIds.has(key))),at,'unknown link ' + key);
  }
  for(const {key,at} of referenceLinks)check(docKinds.has(taskMap.get(key)?.kind)||referenceItemIds.has(key),at,'unknown reference link '+key);
  return errors;
}

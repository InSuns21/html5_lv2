// Deterministic grading: no execution of answers or snippets.
export const normalizationLabels=Object.freeze({exact:'文字列の完全一致（空白・大文字小文字を区別）',trim:'前後の空白を除去（大文字小文字を区別）','nfkc-trim':'NFKC正規化と前後空白の除去（大文字小文字を区別）'});
export function normalizeAnswer(value,mode){
 if(typeof value!=='string'||!Object.hasOwn(normalizationLabels,mode))throw new Error('未対応の短答正規化');
 if(mode==='exact')return value;
 return mode==='trim'?value.trim():value.normalize('NFKC').trim();
}
export function hasAnswer(q,value){
 if(q.kind==='short')return typeof value==='string'&&value.trim().length>0;
 return Array.isArray(value)&&value.length>0;
}
export function gradeQuestion(q,value){
 if(!hasAnswer(q,value))return false;
 if(q.kind==='short')return q.acceptedAnswers.some(a=>normalizeAnswer(a,q.normalization)===normalizeAnswer(value,q.normalization));
 if(!['single','multiple','code'].includes(q.kind)||!Array.isArray(value))return false;
 const chosen=new Set(value);
 return chosen.size===value.length&&chosen.size===q.correct.length&&q.correct.every(id=>chosen.has(id));
}
export function gradePractice(doc,answers){
 const results=doc.questions.map(q=>({id:q.id,scope:q.scope,answered:hasAnswer(q,answers.get(q.id)),correct:gradeQuestion(q,answers.get(q.id))}));
 const groups=new Map();
 for(const r of results)for(const id of r.scope){const g=groups.get(id)??{scope:id,correct:0,total:0};g.total++;if(r.correct)g.correct++;groups.set(id,g);}
 return {results,correct:results.filter(r=>r.correct).length,total:results.length,answered:results.filter(r=>r.answered).length,groups:[...groups.values()]};
}
export function remainingSeconds(deadline,now=Date.now()){return Math.max(0,Math.ceil((deadline-now)/1000));}
export function formatSeconds(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
export function practiceEvents(doc,score,includeQuestions=true){
 return [...(includeQuestions?score.results.map(r=>({kind:'question',id:r.id,documentId:doc.id,value:r.correct})):[]),{kind:doc.kind,id:doc.id,documentId:doc.id,value:{correct:score.correct,total:score.total}}];
}

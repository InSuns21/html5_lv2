import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/18.json',import.meta.url),'utf8'));
export const expected={"QUIZ-18-q01":["A","C"],"QUIZ-18-q02":["2"],"QUIZ-18-q06":["child:true","parent:true"],"QUIZ-18-q08":["3"],"QUIZ-18-q11":["before","caught","done"]};
export const concept={"QUIZ-18-q03":["a","b","d"],"QUIZ-18-q04":["b"],"QUIZ-18-q05":["c"],"QUIZ-18-q07":["a"],"QUIZ-18-q09":["c"],"QUIZ-18-q10":["a","b","d"],"QUIZ-18-q13":["b"]};
export function actualAnswer(q,logs){if(q.kind==='short')return 'debugger';if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

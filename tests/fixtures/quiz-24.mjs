import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/24.json',import.meta.url),'utf8'));
export const expected={"QUIZ-24-q03":["pending","0 3"],"QUIZ-24-q06":["1","B"],"QUIZ-24-q07":["ReadOnlyError","undefined"],"QUIZ-24-q09":["ConstraintError","true"],"QUIZ-24-q13":["true true"]};
const concept={"QUIZ-24-q01":["a","c"],"QUIZ-24-q02":["b"],"QUIZ-24-q04":["a","c"],"QUIZ-24-q05":["c"],"QUIZ-24-q08":["c"],"QUIZ-24-q10":["b"],"QUIZ-24-q11":["a","b","c"],"QUIZ-24-q12":["a","b","c"]};
const short={"QUIZ-24-q14":"deleteDatabase","QUIZ-24-q15":"upgradeneeded"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

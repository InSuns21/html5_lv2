import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/28.json',import.meta.url),'utf8'));
export const expected={"QUIZ-28-q02":["0","InvalidStateError"],"QUIZ-28-q04":["open 1","echo 42","closing 2","close 3 1000"],"QUIZ-28-q06":["6"],"QUIZ-28-q08":["true 2","true 7,8"],"QUIZ-28-q10":["InvalidAccessError","1"]};
const concept={"QUIZ-28-q01":["a","c"],"QUIZ-28-q03":["b"],"QUIZ-28-q05":["a","b","d"],"QUIZ-28-q07":["a","c"],"QUIZ-28-q09":["b"],"QUIZ-28-q11":["a","c"],"QUIZ-28-q12":["c"]};
const short={"QUIZ-28-q13":"data","QUIZ-28-q14":"bufferedAmount"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

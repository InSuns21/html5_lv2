import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/31.json',import.meta.url),'utf8'));
export const expected={"QUIZ-31-q02":["queued","12"],"QUIZ-31-q04":["10 12"],"QUIZ-31-q06":["16","16"],"QUIZ-31-q07":["0","9"],"QUIZ-31-q10":["DataCloneError","number"],"QUIZ-31-q11":["true true"]};
const concept={"QUIZ-31-q01":["a","c"],"QUIZ-31-q03":["c"],"QUIZ-31-q05":["a","c"],"QUIZ-31-q08":["a","c"],"QUIZ-31-q09":["b"],"QUIZ-31-q12":["c"],"QUIZ-31-q13":"terminate","QUIZ-31-q14":"lineno"};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

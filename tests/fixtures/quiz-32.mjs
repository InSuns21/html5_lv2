import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/32.json',import.meta.url),'utf8'));
export const expected={"QUIZ-32-q02":["true true"],"QUIZ-32-q05":["1 true"],"QUIZ-32-q08":["12 70"],"QUIZ-32-q11":["navigation true"]};
const concept={"QUIZ-32-q01":["a","c"],"QUIZ-32-q03":"now","QUIZ-32-q04":["a","b","c"],"QUIZ-32-q06":["d"],"QUIZ-32-q07":["b"],"QUIZ-32-q09":["c"],"QUIZ-32-q10":["b","c"],"QUIZ-32-q12":["a","b","c"],"QUIZ-32-q13":["b"],"QUIZ-32-q14":"visibilitychange"};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

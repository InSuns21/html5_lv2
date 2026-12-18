import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/21.json',import.meta.url),'utf8'));
export const expected={"QUIZ-21-q05":["3"],"QUIZ-21-q06":["A","C","B"],"QUIZ-21-q07":["true"],"QUIZ-21-q09":["20","50"],"QUIZ-21-q10":["2"],"QUIZ-21-q11":["1"]};
const concept={"QUIZ-21-q01":["b"],"QUIZ-21-q02":["a","d"],"QUIZ-21-q03":["b"],"QUIZ-21-q04":["c"],"QUIZ-21-q08":["a","c"]};
const short={"QUIZ-21-q12":"createElementNS","QUIZ-21-q13":"cancelAnimationFrame"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

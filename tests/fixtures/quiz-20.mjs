import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/20.json',import.meta.url),'utf8'));
export const expected={"QUIZ-20-q02":["255","255"],"QUIZ-20-q03":["255","0"],"QUIZ-20-q04":["30","72"],"QUIZ-20-q05":["13","25"],"QUIZ-20-q07":["0","255"],"QUIZ-20-q09":["24","16"],"QUIZ-20-q10":["255","0"]};
const concept={"QUIZ-20-q01":["b","c"],"QUIZ-20-q06":["b"],"QUIZ-20-q08":["a"],"QUIZ-20-q11":["a","c"]};
const short={"QUIZ-20-q12":"createImageData","QUIZ-20-q13":"SecurityError"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

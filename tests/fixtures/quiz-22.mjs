import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/22.json',import.meta.url),'utf8'));
export const expected={"QUIZ-22-q03":["true false 0"],"QUIZ-22-q04":["true","false"],"QUIZ-22-q05":["0.4 true"],"QUIZ-22-q09":["metadata 0 2 0"],"QUIZ-22-q12":["true","4"],"QUIZ-22-q13":["0 0 255 0 0 255"]};
const concept={"QUIZ-22-q01":["a"],"QUIZ-22-q02":["a","c"],"QUIZ-22-q06":["a","c"],"QUIZ-22-q07":["b"],"QUIZ-22-q08":["a","b"],"QUIZ-22-q10":["a","b","d"],"QUIZ-22-q11":["c"],"QUIZ-22-q14":["c"],"QUIZ-22-q15":["b"]};
const short={"QUIZ-22-q16":"ontimeupdate","QUIZ-22-q17":"load"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/30.json',import.meta.url),'utf8'));
export const expected={"QUIZ-30-q02":["start","undefined","35.5","done"],"QUIZ-30-q05":["number","139.5","stop"],"QUIZ-30-q08":["error 2"],"QUIZ-30-q09":["15 -20 5 false"],"QUIZ-30-q11":["0 9.8 25","16"]};
const concept={"QUIZ-30-q01":["a","c"],"QUIZ-30-q03":["b"],"QUIZ-30-q04":["a","c","d"],"QUIZ-30-q06":["c"],"QUIZ-30-q07":["a","c"],"QUIZ-30-q10":["a","b","d"],"QUIZ-30-q12":["c"],"QUIZ-30-q13":"clearWatch","QUIZ-30-q14":"coords"};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

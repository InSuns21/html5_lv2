import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/27.json',import.meta.url),'utf8'));
export const expected={"QUIZ-27-q02":["0","1 0"],"QUIZ-27-q04":["load 404"],"QUIZ-27-q06":["object 42","InvalidStateError"],"QUIZ-27-q08":["abort,loadend","0"],"QUIZ-27-q10":["load 200","error 0"],"QUIZ-27-q13":["false 404"]};
const concept={"QUIZ-27-q01":["a","c"],"QUIZ-27-q03":["c"],"QUIZ-27-q05":["a","b"],"QUIZ-27-q07":["a","c"],"QUIZ-27-q09":["a","b","d"],"QUIZ-27-q11":["d"],"QUIZ-27-q12":["a","c"]};
const short={"QUIZ-27-q14":"readyState","QUIZ-27-q15":"timeout"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

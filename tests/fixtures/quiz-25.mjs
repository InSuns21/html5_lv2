import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/25.json',import.meta.url),'utf8'));
export const expected={"QUIZ-25-q02":["0","true true"],"QUIZ-25-q04":["5 3","猫"],"QUIZ-25-q05":["2 true","de 6"],"QUIZ-25-q08":["string","data:text/plain;base64,Wg=="],"QUIZ-25-q09":["0 true","1 true","2 hi"],"QUIZ-25-q11":["aborted","ended","2 true"],"QUIZ-25-q12":["A","B"]};
const concept={"QUIZ-25-q01":["a","c"],"QUIZ-25-q03":["c"],"QUIZ-25-q06":["a","b"],"QUIZ-25-q07":["c"],"QUIZ-25-q10":["a","c","d"],"QUIZ-25-q13":["c"]};
const short={"QUIZ-25-q14":"result","QUIZ-25-q15":"lastModified"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

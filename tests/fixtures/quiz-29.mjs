import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/29.json',import.meta.url),'utf8'));
export const expected={"QUIZ-29-q02":["0","open 1","1 event-1","closed 2"],"QUIZ-29-q05":["error 2"],"QUIZ-29-q08":["false undefined","1 event-1","2 event-2"],"QUIZ-29-q11":["open 1","error 0","open 2"]};
const concept={"QUIZ-29-q01":["a","c"],"QUIZ-29-q03":["c"],"QUIZ-29-q04":["a","b","d"],"QUIZ-29-q06":["a"],"QUIZ-29-q07":["a","b","d"],"QUIZ-29-q09":["a"],"QUIZ-29-q10":["a","b","d"],"QUIZ-29-q12":["b"]};
const short={"QUIZ-29-q13":"lastEventId","QUIZ-29-q14":"Last-Event-ID"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

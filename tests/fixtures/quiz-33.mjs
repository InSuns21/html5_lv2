import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/33.json',import.meta.url),'utf8'));
export const expected={"QUIZ-33-q02":["DOWNLOADING","UPDATEREADY"],"QUIZ-33-q06":["detach","error","switch"],"QUIZ-33-q08":["first","new","failed"],"QUIZ-33-q12":["boolean","offline"]};
const concept={"QUIZ-33-q01":["a","b","c"],"QUIZ-33-q03":"status","QUIZ-33-q04":["d"],"QUIZ-33-q05":["a","b","d"],"QUIZ-33-q07":["a"],"QUIZ-33-q09":["a","b","c"],"QUIZ-33-q10":"updateready","QUIZ-33-q11":["a","c","d"],"QUIZ-33-q13":["c"],"QUIZ-33-q14":["b"]};
export function actualAnswer(q,logs){if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

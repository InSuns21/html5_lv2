import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/19.json',import.meta.url),'utf8'));
export const expected={"QUIZ-19-q02":["0","255"],"QUIZ-19-q04":["true","false"],"QUIZ-19-q05":["255","false"],"QUIZ-19-q07":["true","false"],"QUIZ-19-q09":["IndexSizeError"],"QUIZ-19-q10":["true","false"]};
const concept={"QUIZ-19-q01":["b"],"QUIZ-19-q03":["a","c","d"],"QUIZ-19-q06":["a"],"QUIZ-19-q08":["a","b"],"QUIZ-19-q11":["c"]};
const short={"QUIZ-19-q12":"beginPath","QUIZ-19-q13":"measureText"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}

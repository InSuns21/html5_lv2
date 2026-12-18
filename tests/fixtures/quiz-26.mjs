import {readFileSync} from 'node:fs';
export const doc=JSON.parse(readFileSync(new URL('../../content/questions/26.json',import.meta.url),'utf8'));
export const expected={"QUIZ-26-q02":["2 4 8 12"],"QUIZ-26-q04":["8,7,10 9,10"],"QUIZ-26-q05":["254,2,3","0,255,4"],"QUIZ-26-q07":["8240 12320"],"QUIZ-26-q08":["0,2,1,0"],"QUIZ-26-q10":["RangeError","true"],"QUIZ-26-q12":["2 YZ"]};
const concept={"QUIZ-26-q01":["a","c"],"QUIZ-26-q03":["c"],"QUIZ-26-q06":["a","c","d"],"QUIZ-26-q09":["d"],"QUIZ-26-q11":["a","d"],"QUIZ-26-q13":["c"]};
const short={"QUIZ-26-q14":"byteOffset","QUIZ-26-q15":"revokeObjectURL"};
export function actualAnswer(q,logs){if(q.kind==='short')return short[q.id];if(!q.code)return concept[q.id];return q.options.filter(o=>o.text===logs.join(' → ')).map(o=>o.id);}
